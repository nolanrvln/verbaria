import type { MetaRow } from '../../db/types'
import { dayKey } from '../../db/meta'

export const REMINDER_DAYS = 7

type ReminderInput = Pick<MetaRow, 'lastExportAt' | 'usageDays'>

/**
 * Jours d'usage depuis le dernier export (ou depuis le premier lancement).
 * Le jour même de l'export ne compte pas.
 */
export function usageDaysSinceExport(meta: ReminderInput): number {
  const since = meta.lastExportAt === null ? null : dayKey(meta.lastExportAt)
  return meta.usageDays.filter((day) => since === null || day > since).length
}

/** Faut-il rappeler d'exporter ? Fonction pure. */
export const shouldRemindExport = (meta: ReminderInput) =>
  usageDaysSinceExport(meta) >= REMINDER_DAYS
