import { expect, test, type Page } from '@playwright/test'
import { conjugate, PERSONS } from '../../src/content/es/conjugacion.js'
import { loadWords } from '../../src/content/es/index.js'
import type { Word } from '../../src/content/types'
import { clearSpoken, fakeSpeech, lastSpoken, setHeard } from './fakes'
import { openLang } from './first-opening'

// J2a : une question de chaque exercice (écran de démonstration, voix et micro simulés),
// Répétition hors ligne en auto-évaluation, test de niveau jusqu'à A2, séance de comètes.

const words = loadWords() as Word[]
const meaning = new Map(words.map((w) => [w.target[0], w.native.join(' / ')]))

async function openDemo(page: Page) {
  await page.goto('./')
  await page.getByLabel('Espagnol').click()
  await page.getByTestId('open-settings').click()
  await page.locator('summary', { hasText: 'Données' }).click()
  await page.getByTestId('open-demo').click()
  await expect(page.getByRole('heading', { name: 'Essayer les exercices' })).toBeVisible()
  // Contenu chargé (première question affichée)
  await expect(page.locator('#q-prompt')).toBeVisible()
}

/** Placement de l'espagnol, lu directement dans IndexedDB. */
const placementInDb = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ startWordId: string; startRank: null; presumedKnown: string[] }>(
        (resolve, reject) => {
          const open = indexedDB.open('verbaria')
          open.onerror = () => reject(open.error)
          open.onsuccess = () => {
            const get = open.result.transaction('profiles').objectStore('profiles').get('es')
            get.onsuccess = () => {
              open.result.close()
              resolve(get.result.placement)
            }
          }
        }
      )
  )

/** QCM : clique le sens du mot affiché (homonymes : celui qui est proposé). */
async function pickMeaning(page: Page) {
  const shown = (await page.locator('#q-prompt').textContent())?.trim() ?? ''
  const choices = (await page.locator('.choice').allTextContents()).map((c) => c.trim())
  const right = words
    .filter((w) => w.target[0] === shown)
    .map((w) => w.native.join(' / '))
    .find((m) => choices.includes(m))
  await page
    .locator('.choice')
    .nth(choices.indexOf(right ?? ''))
    .click()
}

const tab = (page: Page, name: string) => page.getByRole('tab', { name }).click()
const feedback = (page: Page) => page.locator('.feedback')

async function type(page: Page, answer: string) {
  await page.locator('#answer').fill(answer)
  await page.getByRole('button', { name: 'Valider' }).click()
}

test.describe('écran de démonstration', () => {
  test.beforeEach(async ({ page }) => {
    await fakeSpeech(page)
    await openDemo(page)
  })

  test('une question de chaque exercice', async ({ page }) => {
    // Reconnaître
    await tab(page, 'Reconnaître')
    await pickMeaning(page)
    await expect(feedback(page)).toHaveAttribute('data-verdict', 'ok')

    // Écrire : un mot qui a cette traduction (un synonyme est juste aussi)
    await tab(page, 'Écrire')
    const fr = (await page.locator('.prompt').textContent())?.trim() ?? ''
    const written = words.find((w) => w.native.join(' / ') === fr)
    await type(page, written?.target[0] ?? '')
    await expect(feedback(page)).toHaveAttribute('data-verdict', 'ok')

    // Phrase à trous : la forme est ce qui manque à la phrase d'exemple
    await tab(page, 'Phrase à trous')
    const shown = (await page.locator('.prompt.cloze').textContent()) ?? ''
    const [before = '', after = ''] = shown.split('____')
    const exFr = (await page.locator('.translation').textContent())?.trim() ?? ''
    const ex =
      words.find((w) => w.exFr === exFr && w.ex.startsWith(before) && w.ex.endsWith(after))?.ex ??
      ''
    await type(page, ex.slice(before.length, ex.length - after.length))
    await expect(feedback(page)).toHaveAttribute('data-verdict', 'ok')

    // Dictée : on écrit ce que la voix a lu
    await clearSpoken(page)
    await tab(page, 'Dictée')
    await expect(page.getByText(/que vous entendez/)).toBeVisible()
    await expect.poll(() => lastSpoken(page)).not.toBe('')
    await type(page, await lastSpoken(page))
    await expect(feedback(page)).toHaveAttribute('data-verdict', 'ok')

    // Répétition : avis Google au premier usage, puis reconnaissance simulée
    await clearSpoken(page)
    await tab(page, 'Répétition')
    await expect(page.getByText('Écoutez, puis répétez la phrase')).toBeVisible()
    await expect.poll(() => lastSpoken(page)).toMatch(/\s/)
    await setHeard(page, await lastSpoken(page))
    await page.getByRole('button', { name: /Parler/ }).click()
    await expect(page.getByText('Avant d’utiliser le micro')).toBeVisible()
    await page.getByRole('button', { name: 'Utiliser le micro' }).click()
    await expect(feedback(page)).toHaveAttribute('data-verdict', 'ok')

    // Répétition ratée : mots manqués soulignés ; plus d'avis la deuxième fois
    await clearSpoken(page)
    await page.getByRole('button', { name: 'Suivant' }).click()
    await expect.poll(() => lastSpoken(page)).toMatch(/\s/)
    const sentence = await lastSpoken(page)
    await setHeard(page, sentence.split(' ').slice(0, 1).join(' '))
    await page.getByRole('button', { name: /Parler/ }).click()
    await expect(feedback(page)).toHaveAttribute('data-verdict', 'wrong')
    await expect(page.locator('.marks .missed').first()).toBeVisible()

    // Conjugaison : la forme attendue pour la personne et le temps affichés
    await tab(page, 'Conjugaison')
    const inf = (await page.locator('.prompt').textContent())?.trim() ?? ''
    const tense = (await page.locator('[data-tense]').getAttribute('data-tense')) ?? ''
    const person = (await page.locator('.question strong').textContent())?.trim() ?? ''
    const forms = conjugate(inf, tense) ?? []
    await type(page, forms[PERSONS.indexOf(person)] ?? '')
    await expect(feedback(page)).toHaveAttribute('data-verdict', 'ok')
  })

  test('Répétition hors ligne : auto-évaluation', async ({ page, context }) => {
    await context.setOffline(true)
    await tab(page, 'Répétition')
    // Sans reconnaissance possible, la phrase s'affiche et l'élève se note
    await expect(page.locator('.prompt.sentence')).toBeVisible()
    await expect(page.getByRole('button', { name: /Parler/ })).toHaveCount(0)
    await page.getByRole('button', { name: 'Presque' }).click()
    await expect(feedback(page)).toHaveAttribute('data-verdict', 'close')
    await context.setOffline(false)
  })

  test('Répétition : rien entendu, puis repli sur l’auto-évaluation', async ({ page }) => {
    await tab(page, 'Répétition')
    await page.getByRole('button', { name: /Parler/ }).click()
    await page.getByRole('button', { name: 'Utiliser le micro' }).click()
    await expect(page.getByRole('alert')).toContainText('rien entendu')
    await page.getByRole('button', { name: 'M’auto-évaluer' }).click()
    await page.getByRole('button', { name: 'Bien dit' }).click()
    await expect(feedback(page)).toHaveAttribute('data-verdict', 'ok')
  })
})

test('test de niveau jusqu’à un point de départ en A2', async ({ page }) => {
  await fakeSpeech(page)
  await page.goto('./')
  await openLang(page)
  await page.getByRole('button', { name: 'Passer le test de niveau' }).click()
  for (let guard = 0; guard < 20; guard++) {
    const level = page.getByTestId('placement-level')
    const result = page.getByTestId('placement-result')
    await expect(level.or(result).first()).toBeVisible()
    if (await result.isVisible()) break
    const prompt = (await page.locator('#q-prompt').textContent())?.trim() ?? ''
    const right = meaning.get(prompt) ?? ''
    // Tout juste en A1, première question d'A2 ratée
    if ((await level.textContent())?.includes('A1')) {
      await page.locator('.choice', { hasText: right }).first().click()
    } else {
      await page.locator('.choice').filter({ hasNotText: right }).first().click()
    }
  }
  const firstA2 = words.find((w) => w.level === 'A2') as Word
  const result = page.getByTestId('placement-result')
  await expect(result).toHaveAttribute('data-level', 'A2')
  await expect(result).toHaveAttribute('data-start', firstA2.id)
  await page.getByRole('button', { name: 'Commencer ici' }).click()
  await expect(page.getByTestId('tonight')).toContainText('6 mots nouveaux')
  const before = await placementInDb(page)
  expect(before).toMatchObject({ startWordId: firstA2.id, startRank: null })
  expect(before.presumedKnown).toHaveLength(words.filter((w) => w.level === 'A1').length)

  // Après rechargement (D15) : même placement figé, mêmes mots nouveaux
  await page.reload()
  expect(await placementInDb(page)).toEqual(before)

  // Les mots d'A1 sont présumés connus : la première fiche est le premier mot d'A2
  await expect(page.getByTestId('tonight')).toContainText('6 mots nouveaux')
  await page.getByRole('button', { name: 'Abrir el astrolabio' }).click()
  await expect(page.getByText('Mot nouveau')).toBeVisible()
  await expect(page.getByText(firstA2.target[0] ?? '', { exact: true }).first()).toBeVisible()
})

test('séance de comètes', async ({ page }) => {
  await fakeSpeech(page)
  await page.goto('./')
  await openLang(page)
  await page.getByRole('button', { name: 'Je débute' }).click()
  await expect(page.getByTestId('tonight')).toBeVisible()
  await expect(page.getByTestId('comets')).toHaveCount(0)

  // Trois cartes ratées 7 fois, pas encore dues
  const comets = words.slice(40, 43)
  await page.evaluate(
    async (ids) => {
      const db = await new Promise<IDBDatabase>((ok, ko) => {
        const req = indexedDB.open('verbaria')
        req.onsuccess = () => ok(req.result)
        req.onerror = () => ko(req.error)
      })
      const tx = db.transaction('cards', 'readwrite')
      const now = Date.now()
      for (const wordId of ids) {
        tx.objectStore('cards').put({
          wordId,
          exercise: 1,
          lang: 'es',
          due: now + 9e8,
          stability: 2,
          difficulty: 8,
          scheduledDays: 10,
          learningSteps: 0,
          reps: 14,
          lapses: 7,
          state: 2,
          lastReview: now - 1e8,
          createdAt: now - 9e9
        })
      }
      await new Promise((ok) => (tx.oncomplete = ok))
      db.close()
    },
    comets.map((w) => w.id)
  )
  await page.reload()

  await page.getByTestId('comets').click()
  for (let n = 0; n < comets.length; n++) {
    const prompt = (await page.locator('#q-prompt').textContent())?.trim() ?? ''
    expect(comets.map((w) => w.target[0])).toContain(prompt)
    await page
      .locator('.choice', { hasText: meaning.get(prompt) ?? '' })
      .first()
      .click()
    await page.getByRole('button', { name: 'Suivant' }).click()
  }
  await expect(page.getByRole('heading', { name: 'Bilan de la séance' })).toBeVisible()
})
