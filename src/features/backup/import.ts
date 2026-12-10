import type { VerbariaDb } from '../../db/db'
import { convertPlacements } from '../placement/convert'
import type { ExportFile } from './types'

/** Nombre de lignes par table, pour la confirmation. */
export const summarize = (file: ExportFile): Record<string, number> =>
  Object.fromEntries(Object.entries(file.tables).map(([name, rows]) => [name, rows.length]))

/**
 * Remplace toutes les données en une seule transaction : en cas d'erreur, rien ne change.
 * L'état du stockage persistant reste celui de l'appareil.
 */
export async function applyImport(db: VerbariaDb, file: ExportFile) {
  await db.transaction('rw', db.tables, async () => {
    const persisted = (await db.meta.get('app'))?.persisted ?? null
    for (const table of db.tables) {
      await table.clear()
      await table.bulkAdd(file.tables[table.name] ?? [])
    }
    await db.meta.update('app', { persisted })
  })
  // Un export d'avant v5 garde un rang de départ : même conversion qu'au démarrage
  await convertPlacements(db)
}
