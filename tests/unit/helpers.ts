import { readFileSync } from 'node:fs'
import { VerbariaDb } from '../../src/db/db'
import type { ExportFile } from '../../src/features/backup/types'

let counter = 0

/** Base neuve et isolée (fake-indexeddb). */
export function freshDb(upTo?: number): VerbariaDb {
  counter += 1
  return new VerbariaDb(`test-${counter}-${Date.now()}`, upTo)
}

export function loadFixture(version: number): ExportFile {
  const url = new URL(`../fixtures/db-v${version}.json`, import.meta.url)
  return JSON.parse(readFileSync(url, 'utf8')) as ExportFile
}

/** Remplit chaque table de la base avec les lignes données. */
export async function fill(db: VerbariaDb, tables: Record<string, unknown[]>) {
  await db.transaction('rw', db.tables, async () => {
    for (const [name, rows] of Object.entries(tables)) await db.table(name).bulkAdd(rows)
  })
}

export async function dump(db: VerbariaDb): Promise<Record<string, unknown[]>> {
  const out: Record<string, unknown[]> = {}
  for (const table of db.tables) out[table.name] = await table.toArray()
  return out
}
