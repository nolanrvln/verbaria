import { DB_NAME, type VerbariaDb } from '../../db/db'
import { buildExport, exportToFile, markExported } from './export'
import { readRawDatabase } from './raw-export'
import { shareOrDownload, type ShareOutcome } from './share'
import { APP_ID, type ExportFile } from './types'

/** Exporte toute la base, la partage ou la télécharge, et note la date si c'est fait. */
export async function exportNow(db: VerbariaDb, now = Date.now()): Promise<ShareOutcome> {
  const outcome = await shareOrDownload(exportToFile(await buildExport(db, now), now))
  if (outcome !== 'cancelled') await markExported(db, now)
  return outcome
}

/** Secours : exporte la base brute, sans Dexie, quand l'appli ne s'ouvre pas. */
export async function exportRaw(now = Date.now()): Promise<ShareOutcome> {
  const tables = await readRawDatabase(DB_NAME)
  const meta = tables.meta?.[0] as { schemaVersion?: unknown } | undefined
  const file: ExportFile = {
    app: APP_ID,
    schemaVersion: typeof meta?.schemaVersion === 'number' ? meta.schemaVersion : 0,
    exportedAt: new Date(now).toISOString(),
    tables
  }
  return shareOrDownload(exportToFile(file, now))
}
