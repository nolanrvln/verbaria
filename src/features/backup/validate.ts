import { SCHEMA_VERSION, migrateExportTables } from '../../db/migrations'
import { APP_ID, type ExportFile } from './types'

export type ImportError =
  'invalid-json' | 'not-verbaria' | 'bad-shape' | 'too-new' | 'unknown-table' | 'missing-table'

export type ParseResult = { ok: true; file: ExportFile } | { ok: false; error: ImportError }

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Valide un fichier de sauvegarde puis le migre vers la version courante.
 * Un fichier plus récent que l'appli est refusé.
 */
export function parseExport(text: string, tableNames: readonly string[]): ParseResult {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, error: 'invalid-json' }
  }
  if (!isRecord(data) || data.app !== APP_ID) return { ok: false, error: 'not-verbaria' }
  const { schemaVersion, exportedAt, tables } = data
  if (
    typeof schemaVersion !== 'number' ||
    !Number.isInteger(schemaVersion) ||
    schemaVersion < 1 ||
    typeof exportedAt !== 'string' ||
    !isRecord(tables)
  ) {
    return { ok: false, error: 'bad-shape' }
  }
  if (schemaVersion > SCHEMA_VERSION) return { ok: false, error: 'too-new' }
  for (const rows of Object.values(tables)) {
    if (!Array.isArray(rows) || !rows.every(isRecord)) return { ok: false, error: 'bad-shape' }
  }
  const migrated = migrateExportTables(tables as ExportFile['tables'], schemaVersion)
  if (Object.keys(migrated).some((name) => !tableNames.includes(name))) {
    return { ok: false, error: 'unknown-table' }
  }
  if (tableNames.some((name) => !(name in migrated))) return { ok: false, error: 'missing-table' }
  return {
    ok: true,
    file: { app: APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt, tables: migrated }
  }
}
