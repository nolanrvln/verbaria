import { describe, expect, it, vi } from 'vitest'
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

  it('v3 → v4 : origine du placement, voix et vitesse par défaut', () => {
    const out = migrateExportTables(loadFixture(3).tables, 3)
    expect(out.profiles?.[0]).toMatchObject({
      placement: { level: 'A2', startRank: 412, source: 'test' },
      prefs: { newPerDay: 10, voice: null, speed: 1 }
    })
    expect(out.profiles?.[1]).toMatchObject({ placement: null, prefs: { voice: null, speed: 1 } })
    const beginner = migrateExportTables(
      { profiles: [{ lang: 'es', placement: { level: 'A1', startRank: 0 }, prefs: {} }] },
      3
    )
    expect(beginner.profiles?.[0]).toMatchObject({ placement: { source: 'beginner' } })
  })

  it('v3 → v4 sur l’appareil : la voix et la vitesse quittent le stockage local', async () => {
    const store = new Map([
      ['verbaria:voice:es', 'Mónica'],
      ['verbaria:speed:es', '0.8']
    ])
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      removeItem: (k: string) => store.delete(k)
    })
    try {
      const old = freshDb(3)
      await fill(old, loadFixture(3).tables)
      old.close()
      const current = new VerbariaDb(old.name)
      await current.open()
      expect(await current.profiles.get('es')).toMatchObject({
        prefs: { voice: 'Mónica', speed: 0.8 }
      })
      expect(await current.profiles.get('it')).toMatchObject({ prefs: { voice: null, speed: 1 } })
      expect(store.size).toBe(0)
      current.close()
    } finally {
      vi.unstubAllGlobals()
    }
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
