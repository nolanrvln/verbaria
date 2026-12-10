// Historique du schéma. Chaque version décrit ses tables (syntaxe Dexie), sa migration
// de la base sur l'appareil et sa migration des fichiers d'export plus anciens.
// Ajouter une version : nouvelle entrée ici + fixture tests/fixtures/db-vN.json.
import type { Transaction } from 'dexie'

export type ExportTables = Record<string, unknown[]>

export interface SchemaStep {
  version: number
  stores: Record<string, string | null>
  /** Migration des données de la base (Dexie upgrade). */
  upgrade?: (tx: Transaction) => Promise<void> | void
  /** Même migration appliquée à un fichier d'export de la version précédente. */
  migrateExport?: (tables: ExportTables) => ExportTables
}

type Row = Record<string, unknown>

const copyWith = (row: unknown, change: (r: Row) => void): Row => {
  const copy = { ...(row as Row) }
  change(copy)
  return copy
}

// v1 → v2 (modifient la ligne en place, comme `Collection.modify` de Dexie)
const V1_VERDICTS: Record<string, string> = { correct: 'ok', close: 'accent', wrong: 'wrong' }
function upgradeReview(r: Row) {
  r.verdict = V1_VERDICTS[String(r.verdict)] ?? 'wrong'
  r.hint ??= 0
  r.expected ??= null
}
function upgradeCard(c: Row) {
  delete c.elapsedDays
}
function upgradeProfile(p: Row) {
  const prefs = (p.prefs ?? {}) as Row
  p.prefs = { newPerDay: 6, maxReviews: 150, ...prefs }
}

// v2 → v3
function upgradeReviewV3(r: Row) {
  r.presented ??= null
  r.selfRated ??= false
}
function upgradeProfileV3(p: Row) {
  if (p.placement && typeof p.placement === 'object') {
    const placement = p.placement as Row
    p.placement = { ...placement, startRank: placement.startRank ?? null }
  }
}
function upgradeSettingsV3(s: Row) {
  s.micNotice ??= null
}

// v3 → v4
/** « Je débute » enregistrait un placement A1 au rang 0 : seul indice de son origine. */
function upgradePlacementV4(p: Row) {
  if (!p.placement || typeof p.placement !== 'object') return
  const placement = p.placement as Row
  const beginner = placement.level === 'A1' && (placement.startRank ?? 0) === 0
  p.placement = { ...placement, source: placement.source ?? (beginner ? 'beginner' : 'test') }
}
function upgradeProfileV4(p: Row, voice: string | null = null, speed = 1) {
  upgradePlacementV4(p)
  p.prefs = { voice, speed, ...(p.prefs as Row) }
}

/** Voix et vitesse gardées jusqu'en v3 dans le stockage local du navigateur. */
function takeLocal(key: string): string | null {
  try {
    const value = globalThis.localStorage?.getItem(key) ?? null
    globalThis.localStorage?.removeItem(key)
    return value
  } catch {
    return null
  }
}
function upgradeProfileFromLocal(p: Row) {
  const lang = String(p.lang)
  const voice = takeLocal(`verbaria:voice:${lang}`)
  const speed = Number(takeLocal(`verbaria:speed:${lang}`)) || 1
  upgradeProfileV4(p, voice, speed)
}

// v4 → v5
/** Liste des présumés connus à calculer (null) : la conversion demande le contenu (convertPlacements). */
function upgradeProfileV5(p: Row) {
  if (!p.placement || typeof p.placement !== 'object') return
  p.placement = { startWordId: null, presumedKnown: null, ...(p.placement as Row) }
}

// v5 → v6
/** Familier d'avant J2c (nom et date seulement) : éveillé ce jour-là, normal, stade 0. */
function upgradeFamiliarV6(f: Row) {
  const awakenedAt = Number(f.awakenedAt ?? f.createdAt ?? 0)
  delete f.createdAt
  f.awakenedAt = awakenedAt
  f.chroma ??= 0
  f.stage ??= 0
  f.evolvedAt ??= [awakenedAt, null, null, null, null]
}

export const SCHEMA_STEPS: readonly SchemaStep[] = [
  {
    version: 1,
    stores: {
      meta: 'key',
      settings: 'key',
      profiles: 'lang',
      cards: '[wordId+exercise], lang, due, wordId',
      reviews: '++id, [wordId+exercise], lang, at',
      familiars: 'lang'
    }
  },
  {
    // J1 : verdicts détaillés, indice et forme attendue dans les réponses ; plafond de
    // révisions dans les réglages ; `elapsedDays` retiré (absent de ts-fsrs 6) ; index
    // [lang+due] pour la file de séance.
    version: 2,
    stores: {
      cards: '[wordId+exercise], lang, due, wordId, [lang+due]'
    },
    upgrade: async (tx) => {
      await tx.table('reviews').toCollection().modify(upgradeReview)
      await tx.table('cards').toCollection().modify(upgradeCard)
      await tx.table('profiles').toCollection().modify(upgradeProfile)
    },
    migrateExport: (tables) => ({
      ...tables,
      reviews: (tables.reviews ?? []).map((r) => copyWith(r, upgradeReview)),
      cards: (tables.cards ?? []).map((c) => copyWith(c, upgradeCard)),
      profiles: (tables.profiles ?? []).map((p) => copyWith(p, upgradeProfile))
    })
  },
  {
    // J2a : exercice réellement présenté et auto-évaluation dans les réponses ; rang du
    // point de départ dans le placement (null = premier mot du niveau) ; choix sur l'avis
    // du micro dans les réglages.
    version: 3,
    stores: {},
    upgrade: async (tx) => {
      await tx.table('reviews').toCollection().modify(upgradeReviewV3)
      await tx.table('profiles').toCollection().modify(upgradeProfileV3)
      await tx.table('settings').toCollection().modify(upgradeSettingsV3)
    },
    migrateExport: (tables) => ({
      ...tables,
      reviews: (tables.reviews ?? []).map((r) => copyWith(r, upgradeReviewV3)),
      profiles: (tables.profiles ?? []).map((p) => copyWith(p, upgradeProfileV3)),
      settings: (tables.settings ?? []).map((s) => copyWith(s, upgradeSettingsV3))
    })
  },
  {
    // J2b : origine du placement (« Je débute » ou test) ; voix et vitesse dans les
    // réglages de la langue, pour qu'elles entrent dans l'export (R1).
    version: 4,
    stores: {},
    upgrade: async (tx) => {
      await tx.table('profiles').toCollection().modify(upgradeProfileFromLocal)
    },
    migrateExport: (tables) => ({
      ...tables,
      profiles: (tables.profiles ?? []).map((p) => copyWith(p, (r) => upgradeProfileV4(r)))
    })
  },
  {
    // J2b2 : identités stables (D15). Le placement garde la liste figée des présumés
    // connus et le mot de départ ; le rang est converti au démarrage, avec le contenu.
    version: 5,
    stores: {},
    upgrade: async (tx) => {
      await tx.table('profiles').toCollection().modify(upgradeProfileV5)
    },
    migrateExport: (tables) => ({
      ...tables,
      profiles: (tables.profiles ?? []).map((p) => copyWith(p, upgradeProfileV5))
    })
  },
  {
    // J2c : familier complet (éveil, chroma, stade et dates d'évolution), séances
    // terminées (lumière calculée, D13) et récompenses à usage unique (D14).
    version: 6,
    stores: {
      sessions: '++id, lang',
      grants: 'key'
    },
    upgrade: async (tx) => {
      await tx.table('familiars').toCollection().modify(upgradeFamiliarV6)
    },
    migrateExport: (tables) => ({
      ...tables,
      familiars: (tables.familiars ?? []).map((f) => copyWith(f, upgradeFamiliarV6)),
      sessions: tables.sessions ?? [],
      grants: tables.grants ?? []
    })
  }
]

const last = SCHEMA_STEPS[SCHEMA_STEPS.length - 1]
if (!last) throw new Error('Aucune version de schéma')
export const SCHEMA_VERSION = last.version

/** Fait passer les tables d'un export de la version `from` à la version courante. */
export function migrateExportTables(tables: ExportTables, from: number): ExportTables {
  let out = tables
  for (const step of SCHEMA_STEPS) {
    if (step.version > from && step.migrateExport) out = step.migrateExport(out)
  }
  return out
}
