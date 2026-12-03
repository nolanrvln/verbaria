import { describe, expect, it } from 'vitest'
import { SCHEMA_STEPS, SCHEMA_VERSION, migrateExportTables } from '../../src/db/migrations'
import { dayKey, touchMeta, withUsageDay } from '../../src/db/meta'
import { VerbariaDb } from '../../src/db/db'
import { dump, fill, freshDb, loadFixture } from './helpers'

describe('schéma et migrations', () => {
  it('les versions se suivent sans trou', () => {
    SCHEMA_STEPS.forEach((step, i) => expect(step.version).toBe(i + 1))
  })

  // Une fixture par version : une base remplie à la version N s'ouvre à la version
  // courante sans perte (après la migration prévue pour les exports).
  for (const step of SCHEMA_STEPS) {
    it(`une base v${step.version} remplie s'ouvre intacte en v${SCHEMA_VERSION}`, async () => {
      const fixture = loadFixture(step.version)
      expect(fixture.schemaVersion).toBe(step.version)
      const old = freshDb(step.version)
      await fill(old, fixture.tables)
      old.close()

      const current = new VerbariaDb(old.name)
      await current.open()
      expect(await dump(current)).toEqual(migrateExportTables(fixture.tables, step.version))
      current.close()
    })
  }

  it('v2 → v3 : exercice présenté, auto-évaluation, rang de départ, avis micro', () => {
    const source = loadFixture(2).tables
    const out = migrateExportTables(source, 2)
    for (const r of out.reviews ?? [])
      expect(r).toMatchObject({ presented: null, selfRated: false })
    expect(out.profiles?.[0]).toMatchObject({ placement: { level: 'A2', startRank: null } })
    expect(out.profiles?.[1]).toMatchObject({ placement: null })
    expect(out.settings?.[0]).toMatchObject({ micNotice: null })
    // La fixture source n'est pas modifiée (copie profonde du placement)
    expect(source.profiles?.[0]).not.toHaveProperty('placement.startRank')
  })

  it('la fixture de la version courante couvre toutes les tables', () => {
    const fixture = loadFixture(SCHEMA_VERSION)
    const db = freshDb()
    const names = db.tables.map((t) => t.name).sort()
    expect(Object.keys(fixture.tables).sort()).toEqual(names)
    for (const name of names) expect(fixture.tables[name]?.length).toBeGreaterThan(0)
  })
})

describe('meta', () => {
  it('note le jour d’usage une seule fois', () => {
    expect(withUsageDay(['2026-11-01'], '2026-11-01')).toEqual(['2026-11-01'])
    expect(withUsageDay(['2026-11-02'], '2026-11-01')).toEqual(['2026-11-01', '2026-11-02'])
  })

  it('crée la ligne meta au premier lancement', async () => {
    const db = freshDb()
    const now = new Date(2026, 10, 3, 9).getTime()
    const meta = await touchMeta(db, now)
    expect(meta).toMatchObject({ firstLaunchAt: now, persisted: null, lastExportAt: null })
    expect(meta.usageDays).toEqual([dayKey(now)])
    const again = await touchMeta(db, now + 86_400_000)
    expect(again.firstLaunchAt).toBe(now)
    expect(again.usageDays).toHaveLength(2)
  })
})
