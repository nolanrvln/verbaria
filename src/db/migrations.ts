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
