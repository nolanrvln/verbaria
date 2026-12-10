import { describe, expect, it, vi } from 'vitest'
import { SCHEMA_STEPS, SCHEMA_VERSION, migrateExportTables } from '../../src/db/migrations'
import { dayKey, touchMeta, withUsageDay } from '../../src/db/meta'
import { VerbariaDb } from '../../src/db/db'
import { loadContent } from '../../src/content/load'
import { applyImport } from '../../src/features/backup/import'
import { parseExport } from '../../src/features/backup/validate'
import { convertPlacements } from '../../src/features/placement/convert'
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

  it('v4 → v5 : liste des présumés connus à calculer, rang gardé pour la conversion', () => {
    const out = migrateExportTables(loadFixture(4).tables, 4)
    expect(out.profiles?.[0]).toMatchObject({
      placement: { startRank: 412, startWordId: null, presumedKnown: null }
    })
  })

  it('v5 → v6 : familier éveillé à sa date, normal, stade 0 ; séances et récompenses vides', () => {
    const out = migrateExportTables(loadFixture(5).tables, 5)
    expect(out.familiars?.[0]).toEqual({
      lang: 'es',
      name: 'Lucero',
      awakenedAt: 1762000300000,
      chroma: 0,
      stage: 0,
      evolvedAt: [1762000300000, null, null, null, null]
    })
    expect(out.sessions).toEqual([])
    expect(out.grants).toEqual([])
  })

  // Migration v5 puis conversion au démarrage, depuis chaque version précédente
  for (const step of SCHEMA_STEPS.filter((s) => s.version < 5)) {
    it(`v${step.version} → v5 : placements convertis en liste figée`, async () => {
      const content = await loadContent('es')
      const old = freshDb(step.version)
      await fill(old, loadFixture(step.version).tables)
      old.close()
      const current = new VerbariaDb(old.name)
      await current.open()
      await convertPlacements(current)
      const es = (await current.profiles.get('es'))?.placement
      // v1-v2 : pas de rang, premier mot d'A2 ; v3-v4 : rang 412
      const start =
        step.version < 3 ? (content.words.find((w) => w.level === 'A2')?.rank ?? -1) : 412
      const carded = new Set((await current.cards.toArray()).map((c) => c.wordId))
      expect(es).toMatchObject({ startRank: null, startWordId: content.words[start]?.id })
      expect(es?.presumedKnown).toEqual(
        content.words.filter((w) => w.rank < start && !carded.has(w.id)).map((w) => w.id)
      )
      for (const p of await current.profiles.toArray())
        if (p.placement) expect(Array.isArray(p.placement.presumedKnown)).toBe(true)
      current.close()
    })
  }

  it('import d’un export v4 : même conversion qu’au démarrage', async () => {
    const content = await loadContent('es')
    const db = freshDb()
    const parsed = parseExport(
      JSON.stringify(loadFixture(4)),
      db.tables.map((t) => t.name)
    )
    if (!parsed.ok) throw new Error(parsed.error)
    await applyImport(db, parsed.file)
    const es = (await db.profiles.get('es'))?.placement
    expect(es?.presumedKnown).toEqual(
      content.words.filter((w) => w.rank < 412 && w.id !== 'es:hola').map((w) => w.id)
    )
    expect((await db.profiles.get('it'))?.placement).toMatchObject({
      presumedKnown: [],
      source: 'beginner'
    })
    expect(await db.cards.count()).toBe(4)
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
