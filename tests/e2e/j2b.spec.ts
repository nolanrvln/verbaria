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
  await page.getByLabel('Espagnol').check()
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
