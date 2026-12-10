import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { loadWords } from '../../src/content/es/index.js'
import type { Word } from '../../src/content/types'
import { openLang } from './first-opening'

// J2c : première ouverture (atlas, éveil), lumière, évolution, sommeil, nom.

test.use({ timezoneId: 'Europe/Paris' })

const words = loadWords() as Word[]
const meaning = new Map(words.map((w) => [w.target[0], w.native.join(' / ')]))
const DAY1 = new Date('2026-03-10T20:00:00+01:00')

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'canShare', { value: undefined })
  })
})

/** Répond juste à toute la séance (QCM), jusqu'à la scène d'évolution ou au bilan. */
async function playSession(page: Page) {
  const scene = page.getByTestId('evolution-scene')
  const summary = page.getByRole('heading', { name: 'Bilan de la séance' })
  for (let guard = 0; guard < 80; guard++) {
    const intro = page.getByRole('button', { name: 'Continuer', exact: true })
    const next = page.getByRole('button', { name: 'Suivant' })
    const prompt = page.locator('#q-prompt')
    await expect(scene.or(summary).or(intro).or(next).or(prompt).first()).toBeVisible()
    if ((await scene.isVisible()) || (await summary.isVisible())) return
    if (await intro.isVisible()) await intro.click()
    else if (await next.isVisible()) await next.click()
    else {
      const right = meaning.get((await prompt.textContent())?.trim() ?? '') ?? ''
      await page.locator('.choice', { hasText: right }).first().click()
      await expect(page.getByTestId('light-gain')).toBeVisible()
    }
  }
  throw new Error('Séance sans fin')
}

test('première ouverture : atlas, éveil avec un nom, Je débute', async ({ page }) => {
  await page.goto('./')
  await page.getByLabel('Espagnol').click()
  await expect(page.getByRole('heading', { name: 'Las Tablas de Toledo' })).toBeVisible()
  await page.getByRole('button', { name: 'Suivant' }).click()
  await page.getByRole('button', { name: 'Suivant' }).click()
  await expect(page.getByRole('heading', { name: 'El lince ibérico' })).toBeVisible()
  await page.getByRole('button', { name: 'Suivant' }).click()

  const awaken = page.getByTestId('awaken')
  await expect(awaken.getByTestId('familiar-figure')).toHaveAttribute('data-species', 'lynx')
  await expect(page.getByTestId('awaken-chroma')).toContainText(/Pardo|Nieve|Noche/)
  await expect(page.getByLabel('Son nom')).toHaveValue('Cachorro')
  await page.getByLabel('Son nom').fill('Lucero')
  await page.getByRole('button', { name: 'L’accueillir' }).click()

  await page.getByRole('button', { name: 'Je débute' }).click()
  const slot = page.getByTestId('familiar-slot')
  await expect(slot.getByTestId('familiar-figure')).toHaveAttribute('data-stage', '0')
  await page.getByTestId('tab-familiar').click()
  await expect(page.getByTestId('familiar-name')).toHaveText('Lucero')
})

test('changer le nom du familier', async ({ page }) => {
  await page.goto('./')
  await openLang(page)
  await page.getByTestId('tab-familiar').click()
  await page.getByRole('button', { name: 'Renommer' }).click()
  await page.getByTestId('rename-input').fill('Estrella')
  await page.getByRole('button', { name: 'Garder ce nom' }).click()
  await expect(page.getByTestId('familiar-name')).toHaveText('Estrella')
  await page.reload()
  await page.getByTestId('tab-familiar').click()
  await expect(page.getByTestId('familiar-name')).toHaveText('Estrella')
})

test('sommeil après 3 jours sans réponse, réveil à la réponse suivante', async ({ page }) => {
  await page.clock.install({ time: DAY1 })
  await page.goto('./')
  await openLang(page)
  await page.getByRole('button', { name: 'Je débute' }).click()
  await page.getByRole('button', { name: 'Abrir el astrolabio' }).click()
  await page.getByRole('button', { name: 'Continuer', exact: true }).click()
  // Réponse fausse exprès : la carte reste due, la séance d'après commence par elle
  const right = meaning.get((await page.locator('#q-prompt').textContent())?.trim() ?? '') ?? ''
  await page.locator('.choice').filter({ hasNotText: right }).first().click()
  await expect(page.getByTestId('familiar-reaction')).toBeVisible()
  await page.getByRole('button', { name: 'Quitter' }).first().click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Quitter' }).click()

  const figure = page.getByTestId('familiar-slot').getByTestId('familiar-figure')
  await expect(figure).toHaveAttribute('data-mood', 'awake')
  await page.clock.setSystemTime(new Date(DAY1.getTime() + 3 * 86400_000))
  await page.reload()
  await expect(figure).toHaveAttribute('data-mood', 'asleep')
  await expect(page.getByTestId('asleep')).toBeVisible()

  // Une réponse le réveille (la séance commence par la révision du mot raté)
  await page.getByRole('button', { name: 'Abrir el astrolabio' }).click()
  await page.locator('.choice').first().click()
  await expect(page.getByTestId('familiar-reaction')).toBeVisible()
  await page.getByRole('button', { name: 'Quitter' }).first().click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Quitter' }).click()
  await expect(figure).toHaveAttribute('data-mood', 'awake')
})

/** Base juste sous le seuil du stade 1 : A1 présumé connu, 7 995 de lumière. */
function preparedBase(lowMotion: boolean) {
  const url = new URL('../fixtures/db-v6.json', import.meta.url)
  const data = JSON.parse(readFileSync(url, 'utf8')) as {
    tables: Record<string, Record<string, unknown>[]>
  }
  const a1 = words.filter((w) => w.level === 'A1').map((w) => w.id)
  const yesterday = DAY1.getTime() - 86400_000
  const t = data.tables
  t.settings = [{ key: 'global', activeLang: 'es', lowMotion, micNotice: null }]
  t.profiles = [
    {
      lang: 'es',
      edition: 'toledo',
      placement: {
        level: 'A2',
        testedAt: yesterday,
        startRank: null,
        startWordId: null,
        presumedKnown: a1,
        source: 'test'
      },
      prefs: { newPerDay: 6, maxReviews: 150, voice: null, speed: 1 }
    }
  ]
  t.familiars = [
    {
      lang: 'es',
      name: 'Lucero',
      awakenedAt: yesterday,
      chroma: 0,
      stage: 0,
      evolvedAt: [yesterday, null, null, null, null]
    }
  ]
  t.cards = []
  t.sessions = []
  t.grants = []
  // 533 bonnes réponses en Reconnaître : 15 chacune pour le lynx, 7 995 de lumière
  t.reviews = Array.from({ length: 533 }, (_, i) => ({
    id: i + 1,
    wordId: a1[i % a1.length],
    exercise: 1,
    lang: 'es',
    at: yesterday,
    verdict: 'ok',
    hint: 0,
    rating: 3,
    durationMs: 3000,
    expected: null,
    presented: null,
    selfRated: false
  }))
  return data
}

async function importBase(page: Page, data: object) {
  await page.goto('./')
  await page.getByTestId('open-settings').click()
  await page.locator('summary', { hasText: 'Données' }).click()
  await page.getByTestId('import-input').setInputFiles({
    name: 'base.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(data))
  })
  await page.getByRole('button', { name: 'Remplacer' }).click()
  await expect(page.getByText('Données importées.')).toBeVisible()
  await page.goto('./')
}

test('profil d’avant J2c sans familier : seulement l’éveil', async ({ page }) => {
  const data = preparedBase(false)
  data.tables.familiars = []
  await importBase(page, data)
  await expect(page.getByTestId('awaken')).toBeVisible()
  await expect(page.getByTestId('atlas')).toHaveCount(0)
  await page.getByRole('button', { name: 'L’accueillir' }).click()
  await expect(page.getByTestId('familiar-slot').getByTestId('familiar-figure')).toBeVisible()
})

async function evolve(page: Page, lowMotion: boolean) {
  await page.clock.install({ time: DAY1 })
  await importBase(page, preparedBase(lowMotion))
  await expect(page.getByTestId('tip-evolution')).toBeVisible()

  await page.getByRole('button', { name: 'Abrir el astrolabio' }).click()
  await playSession(page)
  const scene = page.getByTestId('evolution-scene')
  await expect(scene).toBeVisible()
  await expect(scene).toHaveAttribute('data-reduced', String(lowMotion))
  await expect(scene).toContainText('Lucero devient Lince !')
  await page.getByRole('button', { name: 'Passer' }).click()
  await expect(page.getByText('Évolution : Lucero est maintenant Lince.')).toBeVisible()
  await page.getByRole('button', { name: 'Retour à l’accueil' }).click()

  const slot = page.getByTestId('familiar-slot').getByTestId('familiar-figure')
  await expect(slot).toHaveAttribute('data-stage', '1')
  await page.getByTestId('tab-familiar').click()
  await expect(page.getByTestId('stage-1')).toHaveAttribute('data-state', 'reached')
  await expect(page.getByTestId('stage-2')).toHaveAttribute('data-state', 'next')
}

test('évolution en fin de séance : la scène, puis le nouveau stade', async ({ page }) => {
  await evolve(page, false)
})

test('animations réduites : la scène d’évolution est un simple fondu', async ({ page }) => {
  await evolve(page, true)
  await expect(page.locator('html')).toHaveClass(/low-motion/)
})
