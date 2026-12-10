import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { loadWords } from '../../src/content/es/index.js'
import type { Word } from '../../src/content/types'
import { openLang } from './first-opening'

// J1 : premier lancement → Je débute → séance de 6 mots → lendemain → révisions → export.
// Horloge simulée, fuseau de Paris, 5 s par réponse (note « Bien » au QCM).

test.use({ timezoneId: 'Europe/Paris' })

const words = loadWords() as Word[]
const meaning = new Map(words.map((w) => [w.target[0], w.native.join(' / ')]))
const DAY1 = new Date('2026-03-10T20:00:00+01:00')
const DAY2 = new Date('2026-03-11T20:00:00+01:00')

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'canShare', { value: undefined })
  })
})

/** Répond à toute la séance ; `wrongOnce` : le premier QCM de ce mot est raté exprès. */
async function playSession(page: Page, wrongOnce: string | null) {
  let missed = false
  for (let guard = 0; guard < 80; guard++) {
    const summary = page.getByRole('heading', { name: 'Bilan de la séance' })
    const intro = page.getByRole('button', { name: 'Continuer', exact: true })
    const next = page.getByRole('button', { name: 'Suivant' })
    const prompt = page.locator('#q-prompt')
    await expect(summary.or(intro).or(next).or(prompt).first()).toBeVisible()
    if (await summary.isVisible()) return
    if (await intro.isVisible()) {
      await intro.click()
      continue
    }
    if (await next.isVisible()) {
      await next.click()
      continue
    }
    const word = (await prompt.textContent())?.trim() ?? ''
    const right = meaning.get(word) ?? ''
    await page.clock.fastForward(5000)
    if (word === wrongOnce && !missed) {
      missed = true
      await page.locator('.choice').filter({ hasNotText: right }).first().click()
      await expect(page.getByText('Faux', { exact: true })).toBeVisible()
    } else {
      await page.locator('.choice', { hasText: right }).first().click()
      await expect(page.locator('.feedback')).toBeVisible()
    }
  }
  throw new Error('Séance sans fin')
}

test('première séance, révisions du lendemain, export', async ({ page }) => {
  await page.clock.install({ time: DAY1 })
  await page.goto('./')

  await openLang(page)
  await page.getByRole('button', { name: 'Je débute' }).click()
  const tonight = page.getByTestId('tonight')
  await expect(tonight).toContainText('0 révision')
  await expect(tonight).toContainText('6 mots nouveaux')

  await page.getByRole('button', { name: 'Abrir el astrolabio' }).click()
  const first = words[0]?.target[0] ?? ''
  await expect(page.getByText('Mot nouveau')).toBeVisible()
  await playSession(page, first)
  await expect(page.getByText('6 mots découverts')).toBeVisible()
  // Séance terminée : la lumière gagnée par le familier (réponses + 20)
  await expect(page.getByTestId('summary-light')).toContainText('de lumière pour votre familier')
  await page.getByRole('button', { name: 'Retour à l’accueil' }).click()

  // Même soir : plus de mots nouveaux
  await expect(tonight.or(page.getByText('Rien à faire ce soir'))).toBeVisible()

  // Lendemain : le mot raté revient, 6 nouveaux mots
  await page.clock.setSystemTime(DAY2)
  await page.reload()
  await expect(tonight).toContainText(/[1-9]\d* révisions?/)
  await expect(tonight).toContainText('6 mots nouveaux')
  await page.getByRole('button', { name: 'Abrir el astrolabio' }).click()
  // La séance commence par la révision (pas de fiche de mot nouveau)
  await expect(page.locator('#q-prompt')).toHaveText(first)

  // Quitter après une réponse demande confirmation
  await page.clock.fastForward(5000)
  await page
    .locator('.choice', { hasText: meaning.get(first) ?? '' })
    .first()
    .click()
  await page.getByRole('button', { name: 'Quitter' }).first().click()
  await expect(page.getByRole('heading', { name: 'Quitter la séance ?' })).toBeVisible()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Quitter' }).click()

  // Export : cartes et réponses
  await page.getByTestId('open-settings').click()
  await page.locator('summary', { hasText: 'Données' }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exporter' }).click()
  const file = await download
  const data = JSON.parse(readFileSync(await file.path(), 'utf8')) as {
    schemaVersion: number
    tables: {
      cards: { wordId: string }[]
      reviews: Record<string, unknown>[]
      sessions: Record<string, unknown>[]
    }
  }
  // Seule la première séance est menée jusqu'au bilan
  expect(data.tables.sessions).toHaveLength(1)
  expect(data.tables.sessions[0]).toMatchObject({ lang: 'es', kind: 'daily' })
  expect(data.schemaVersion).toBe(6)
  expect(new Set(data.tables.cards.map((c) => c.wordId)).size).toBe(6)
  expect(data.tables.reviews.length).toBeGreaterThan(7)
  expect(data.tables.reviews[0]).toMatchObject({
    exercise: 1,
    verdict: 'wrong',
    hint: 0,
    rating: 1,
    expected: null,
    presented: null,
    selfRated: false
  })
  // 5 s simulées, plus le temps réel du clic
  const duration = Number(data.tables.reviews[0]?.durationMs)
  expect(duration).toBeGreaterThanOrEqual(5000)
  expect(duration).toBeLessThan(6000)
})
