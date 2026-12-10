import type { VerbariaDb } from '../db/db'
import { touchMeta, updateMeta } from '../db/meta'
import type { SettingsRow } from '../db/types'
import { readPersistence, requestPersistence } from '../features/backup/persist'
import { convertPlacements } from '../features/placement/convert'

const DEFAULT_SETTINGS: SettingsRow = {
  key: 'global',
  activeLang: null,
  lowMotion: false,
  micNotice: null
}

/**
 * Ouvre et migre la base avant tout affichage, puis prépare l'état minimal.
 * Au premier lancement, demande le stockage persistant et garde la réponse.
 */
export async function boot(db: VerbariaDb, now = Date.now()) {
  await db.open()
  await convertPlacements(db)
  const meta = await touchMeta(db, now)
  if (meta.persisted === null) {
    await updateMeta(db, { persisted: await requestPersistence() })
  } else {
    const current = await readPersistence()
    if (current !== null && current !== meta.persisted) await updateMeta(db, { persisted: current })
  }
  if (!(await db.settings.get('global'))) await db.settings.put(DEFAULT_SETTINGS)
}
