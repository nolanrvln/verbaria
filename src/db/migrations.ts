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
