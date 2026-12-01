import type { ExportTables } from '../../db/migrations'

export const APP_ID = 'verbaria'

/** Fichier de sauvegarde : toutes les tables de la base, telles quelles. */
export interface ExportFile {
  app: typeof APP_ID
  schemaVersion: number
  exportedAt: string
  tables: ExportTables
}
