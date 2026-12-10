import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

// Fixture de la version courante : l'export la restitue à l'identique.
const FIXTURE = new URL('../fixtures/db-v5.json', import.meta.url)

type Tables = Record<string, unknown[]>
interface Backup {
  app: string
  schemaVersion: number
  tables: Tables
}

const fixture = (): Backup => JSON.parse(readFileSync(FIXTURE, 'utf8')) as Backup
const withoutMeta = ({ meta: _meta, ...rest }: Tables) => rest

// Pas de feuille de partage dans le test : on force la voie « téléchargement ».
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'canShare', { value: undefined })
  })
})

async function importFile(page: Page, name: string, data: Backup) {
  await page.getByTestId('import-input').setInputFiles({
    name,
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(data))
  })
  await expect(page.getByRole('heading', { name: 'Remplacer toutes les données ?' })).toBeVisible()
  await page.getByRole('button', { name: 'Remplacer' }).click()
  await expect(page.getByText('Données importées.')).toBeVisible()
}

async function exportFile(page: Page): Promise<{ name: string; data: Backup }> {
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exporter' }).click()
  const file = await download
  return {
    name: file.suggestedFilename(),
    data: JSON.parse(readFileSync(await file.path(), 'utf8')) as Backup
  }
}

test('aller-retour export/import par l’interface', async ({ page }) => {
  await page.goto('./')
  await page.getByTestId('open-settings').click()
  await page.locator('summary', { hasText: 'Données' }).click()

  await importFile(page, 'fixture.json', fixture())
  const first = await exportFile(page)
  expect(first.name).toMatch(/^verbaria-\d{4}-\d{2}-\d{2}\.json$/)
  expect(withoutMeta(first.data.tables)).toEqual(withoutMeta(fixture().tables))
  await expect(page.getByTestId('last-export')).not.toHaveText('jamais')

  // Écraser avec d'autres données, puis restaurer l'export : on retrouve tout.
  const other = fixture()
  other.tables.cards = []
  other.tables.reviews = []
  await importFile(page, 'autre.json', other)
  await importFile(page, first.name, first.data)

  const second = await exportFile(page)
  expect(withoutMeta(second.data.tables)).toEqual(withoutMeta(first.data.tables))
})

test('refuse clairement une sauvegarde plus récente', async ({ page }) => {
  await page.goto('./')
  await page.getByTestId('open-settings').click()
  await page.locator('summary', { hasText: 'Données' }).click()
  await page.getByTestId('import-input').setInputFiles({
    name: 'futur.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ ...fixture(), schemaVersion: 999 }))
  })
  await expect(page.getByText('version plus récente')).toBeVisible()
})
