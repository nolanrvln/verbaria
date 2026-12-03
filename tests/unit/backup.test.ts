import { describe, expect, it } from 'vitest'
import { SCHEMA_VERSION } from '../../src/db/migrations'
import { buildExport, exportFileName, markExported } from '../../src/features/backup/export'
import { applyImport, summarize } from '../../src/features/backup/import'
import { parseExport } from '../../src/features/backup/validate'
import { readRawDatabase } from '../../src/features/backup/raw-export'
import { dump, fill, freshDb, loadFixture } from './helpers'

const fixture = () => loadFixture(SCHEMA_VERSION)

describe('export', () => {
  it('contient toutes les tables de la base, sans exception', async () => {
    const db = freshDb()
    await fill(db, fixture().tables)
    const file = await buildExport(db)
    // Échoue si une table de db.tables manque dans l’export.
    for (const table of db.tables) {
      expect(file.tables, `table « ${table.name} » absente de l’export`).toHaveProperty(table.name)
      expect(file.tables[table.name]).toEqual(await table.toArray())
    }
    expect(Object.keys(file.tables).sort()).toEqual(db.tables.map((t) => t.name).sort())
    expect(file).toMatchObject({ app: 'verbaria', schemaVersion: SCHEMA_VERSION })
  })

  it('nomme le fichier verbaria-AAAA-MM-JJ.json', () => {
    expect(exportFileName(new Date(2026, 0, 5, 23).getTime())).toBe('verbaria-2026-01-05.json')
  })

  it('note la date du dernier export', async () => {
    const db = freshDb()
    await fill(db, fixture().tables)
    await markExported(db, 42)
    expect(await db.meta.get('app')).toMatchObject({ lastExportAt: 42, usageDays: [] })
  })
})

describe('aller-retour', () => {
  it('base remplie → export → base vidée → import → contenu identique', async () => {
    const db = freshDb()
    await fill(db, fixture().tables)
    const before = await dump(db)
    const text = JSON.stringify(await buildExport(db))

    await db.delete()
    await db.open()
    expect(await db.meta.count()).toBe(0)

    const parsed = parseExport(
      text,
      db.tables.map((t) => t.name)
    )
    if (!parsed.ok) throw new Error(parsed.error)
    await applyImport(db, parsed.file)
    // La meta importée garde l'état de stockage de l'appareil (aucune ligne avant : null).
    const after = await dump(db)
    expect({ ...after, meta: before.meta }).toEqual(before)
    expect(summarize(parsed.file)).toMatchObject({ cards: 4, reviews: 6 })
  })

  it('un import qui échoue ne touche à rien', async () => {
    const db = freshDb()
    await fill(db, fixture().tables)
    const before = await dump(db)
    const broken = fixture()
    broken.tables.cards = [{ pasDeCle: true }]
    await expect(applyImport(db, broken)).rejects.toThrow()
    expect(await dump(db)).toEqual(before)
  })

  it('garde l’état du stockage persistant de l’appareil', async () => {
    const db = freshDb()
    await fill(db, fixture().tables)
    await db.meta.update('app', { persisted: false })
    await applyImport(db, fixture())
    expect((await db.meta.get('app'))?.persisted).toBe(false)
  })
})

describe('validation', () => {
  const names = freshDb().tables.map((t) => t.name)
  const text = (patch: object) => JSON.stringify({ ...fixture(), ...patch })

  it('accepte la fixture', () => {
    expect(parseExport(text({}), names).ok).toBe(true)
  })

  it.each([
    ['pas du JSON', '{oups', 'invalid-json'],
    ['autre appli', text({ app: 'autre' }), 'not-verbaria'],
    ['sans version', text({ schemaVersion: 'v1' }), 'bad-shape'],
    ['table non tableau', text({ tables: { meta: {} } }), 'bad-shape'],
    ['plus récent', text({ schemaVersion: SCHEMA_VERSION + 1 }), 'too-new'],
    ['table inconnue', text({ tables: { ...fixture().tables, intrus: [] } }), 'unknown-table'],
    ['table manquante', text({ tables: { meta: [] } }), 'missing-table']
  ])('refuse un fichier %s', (_label, input, error) => {
    expect(parseExport(input, names)).toEqual({ ok: false, error })
  })
})

describe('export de secours', () => {
  it('lit la base brute sans Dexie', async () => {
    const db = freshDb()
    await fill(db, fixture().tables)
    db.close()
    const raw = await readRawDatabase(db.name)
    expect(raw.cards).toHaveLength(4)
    expect(Object.keys(raw).sort()).toEqual(Object.keys(fixture().tables).sort())
  })
})
