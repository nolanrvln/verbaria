import { expect, test } from '@playwright/test'

test('se charge, passe hors ligne, se recharge et marche encore', async ({ page, context }) => {
  await page.goto('./')
  await expect(page.getByTestId('tab-night')).toBeVisible()

  // Attendre que le service worker ait tout mis en précache, puis qu'il contrôle la page.
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await page.reload()
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
    .toBe(true)

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByTestId('tab-night')).toBeVisible()
  await page.getByTestId('open-settings').click()
  await page.locator('summary', { hasText: 'Données' }).click()
  await expect(page.getByTestId('last-export')).toBeVisible()
  await context.setOffline(false)
})
