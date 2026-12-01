import type { VerbariaDb } from '../../db/db'
import { dayKey } from '../../db/meta'
import { SCHEMA_VERSION } from '../../db/migrations'
import { APP_ID, type ExportFile } from './types'

/** Lit toutes les tables en parcourant `db.tables` : une nouvelle table y entre d'office. */
export async function buildExport(db: VerbariaDb, now = Date.now()): Promise<ExportFile> {
  const tables: ExportFile['tables'] = {}
  await db.transaction('r', db.tables, async () => {
    for (const table of db.tables) tables[table.name] = await table.toArray()
  })
  return {
    app: APP_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date(now).toISOString(),
    tables
  }
}

export const exportFileName = (now: number) => `verbaria-${dayKey(now)}.json`

export function exportToFile(file: ExportFile, now: number): File {
  return new File([JSON.stringify(file)], exportFileName(now), { type: 'application/json' })
}

/** Note la date de l'export et remet le compteur de jours d'usage à zéro. */
export async function markExported(db: VerbariaDb, now: number) {
  await db.meta.update('app', { lastExportAt: now, usageDays: [] })
}
