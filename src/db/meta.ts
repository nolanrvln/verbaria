import type { VerbariaDb } from './db'
import { SCHEMA_VERSION } from './migrations'
import type { MetaRow } from './types'

/** Jour local au format AAAA-MM-JJ. */
export function dayKey(time: number | Date): string {
  const d = new Date(time)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const MAX_USAGE_DAYS = 60

/** Ajoute le jour d'usage s'il manque (liste bornée, triée). Fonction pure. */
export function withUsageDay(days: readonly string[], today: string): string[] {
  if (days.includes(today)) return [...days]
  return [...days, today].sort().slice(-MAX_USAGE_DAYS)
}

export function newMeta(now: number): MetaRow {
  return {
    key: 'app',
    schemaVersion: SCHEMA_VERSION,
    firstLaunchAt: now,
    lastExportAt: null,
    persisted: null,
    usageDays: []
  }
}

/** Crée la ligne meta au premier lancement et note le jour d'usage. */
export async function touchMeta(db: VerbariaDb, now: number): Promise<MetaRow> {
  return db.transaction('rw', db.meta, async () => {
    const current = (await db.meta.get('app')) ?? newMeta(now)
    const meta: MetaRow = {
      ...current,
      schemaVersion: SCHEMA_VERSION,
      usageDays: withUsageDay(current.usageDays, dayKey(now))
    }
    await db.meta.put(meta)
    return meta
  })
}

export async function updateMeta(db: VerbariaDb, patch: Partial<Omit<MetaRow, 'key'>>) {
  await db.meta.update('app', patch)
}
