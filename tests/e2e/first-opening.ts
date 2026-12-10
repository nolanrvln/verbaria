// Première ouverture d'une langue (J2c) : choisir la langue, passer l'atlas, accueillir
// le familier. Les specs qui ne testent pas l'éveil passent par ici.
import { expect, type Page } from '@playwright/test'

export async function openLang(page: Page, label = 'Espagnol') {
  await page.getByLabel(label).click()
  const awaken = page.getByRole('button', { name: 'L’accueillir' })
  for (let guard = 0; guard < 5 && !(await awaken.isVisible()); guard++) {
    await page.getByRole('button', { name: 'Suivant' }).click()
  }
  await awaken.click()
  await expect(page.getByRole('button', { name: 'Je débute' })).toBeVisible()
}
