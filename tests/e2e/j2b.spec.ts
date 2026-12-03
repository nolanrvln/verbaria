import { expect, test, type Page } from '@playwright/test'

// J2b : onglets, bouton retour d'Android (historique), séance gardée.

const current = (page: Page, tab: string) =>
  expect(page.getByTestId(`tab-${tab}`)).toHaveAttribute('aria-current', 'page')

test('onglets, puis retour jusqu’à la Nuit et sortie de l’appli', async ({ page }) => {
  await page.goto('./')
  await current(page, 'night')
  for (const tab of ['register', 'sky', 'familiar']) {
    await page.getByTestId(`tab-${tab}`).click()
    await current(page, tab)
  }
  // Les onglets se remplacent : un seul retour ramène à la Nuit…
  await page.goBack()
  await current(page, 'night')
  // … et le suivant quitte l'appli.
  await page.goBack()
  expect(page.url()).not.toContain('/verbaria/')
})

test('retour pendant une séance : confirmation après une réponse', async ({ page }) => {
  await page.goto('./')
  await page.getByLabel('Espagnol').click()
  await page.getByRole('button', { name: 'Je débute' }).click()
  await page.getByRole('button', { name: 'Abrir el astrolabio' }).click()
  await page.getByRole('button', { name: 'Continuer', exact: true }).click()
  await page.locator('.choice').first().click()
  await expect(page.locator('.feedback')).toBeVisible()

  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Quitter la séance ?' })).toBeVisible()
  await page.getByRole('button', { name: 'Continuer la séance' }).click()
  await expect(page.locator('.feedback')).toBeVisible()

  await page.goBack()
  await page.getByRole('button', { name: 'Quitter', exact: true }).last().click()
  await current(page, 'night')
  // La séance est bien sortie de l'historique : un retour quitte l'appli.
  await page.goBack()
  expect(page.url()).not.toContain('/verbaria/')
})

test('Nuit : conseil du test de niveau après « Je débute », écarté jusqu’au lendemain', async ({
  page
}) => {
  await page.goto('./')
  await page.getByLabel('Espagnol').click()
  await page.getByRole('button', { name: 'Je débute' }).click()
  const tip = page.getByTestId('tip-placement')
  await expect(tip).toBeVisible()
  await expect(page.getByTestId('sky-preview')).toContainText('0 étoile découverte')
  await expect(page.getByTestId('streak')).toContainText('0')
  await tip.getByRole('button', { name: 'Plus tard' }).click()
  await expect(tip).toHaveCount(0)
  // Changer de langue par la pastille : deux touchers
  await page.getByTestId('lang-pill').click()
  await page.getByRole('button', { name: 'Italien' }).click()
  await expect(page.getByTestId('lang-pill')).toHaveText(/Italien/)
  await expect(page.getByRole('button', { name: 'Je débute' })).toBeVisible()
})

test('Réglages : mots nouveaux par jour, animations réduites, retour à la Nuit', async ({
  page
}) => {
  await page.goto('./')
  await page.getByLabel('Espagnol').click()
  await page.getByRole('button', { name: 'Je débute' }).click()
  await expect(page.getByTestId('tonight')).toContainText('6 mots nouveaux')

  await page.getByTestId('open-settings').click()
  await expect(page.getByRole('heading', { name: 'Réglages' })).toBeFocused()
  await page.getByTestId('new-per-day').fill('3')
  await page.getByTestId('new-per-day').blur()
  await page.locator('summary', { hasText: 'Voix et animations' }).click()
  await page.getByTestId('low-motion').check()
  await expect(page.locator('html')).toHaveClass(/low-motion/)

  await page.goBack()
  await current(page, 'night')
  await expect(page.getByTestId('tonight')).toContainText('3 mots nouveaux')
})

test('le Registre garde sa position de défilement', async ({ page }) => {
  await page.goto('./')
  await page.getByLabel('Espagnol').click()
  await page.getByRole('button', { name: 'Je débute' }).click()
  await page.getByTestId('tab-register').click()
  await page.getByText('Voir le tableau').click()
  await expect(page.getByTestId('register-table')).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, 400))
  const before = await page.evaluate(() => window.scrollY)
  expect(before).toBeGreaterThan(100)
  // Écran poussé puis retour
  await page.getByTestId('open-settings').click()
  await page.goBack()
  await current(page, 'register')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(before)
  // Autre onglet puis retour à l'onglet
  await page.getByTestId('tab-night').click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await page.getByTestId('tab-register').click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(before)
  await expect(page.getByTestId('register-table')).toBeVisible()
})
