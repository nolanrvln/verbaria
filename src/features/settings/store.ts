// Enregistrement des réglages : ceux de la langue (profil) et ceux de l'appli.
import type { Lang } from '../../content/types'
import type { VerbariaDb } from '../../db/db'
import type { Prefs } from '../../db/types'
import { clampPrefs } from '../srs/queue'

/** Modifie les réglages d'une langue (bornés) ; sans profil, ne fait rien. */
export async function savePrefs(
  db: VerbariaDb,
  lang: Lang,
  patch: Partial<Prefs>
): Promise<Prefs | null> {
  const profile = await db.profiles.get(lang)
  if (!profile) return null
  const prefs = clampPrefs({ ...profile.prefs, ...patch })
  await db.profiles.update(lang, { prefs })
  return prefs
}

export async function setLowMotion(db: VerbariaDb, lowMotion: boolean) {
  await db.settings.update('global', { lowMotion })
}

/** Remet l'avis sur le micro à zéro : il sera montré de nouveau avant le prochain usage. */
export async function resetMicNotice(db: VerbariaDb) {
  await db.settings.update('global', { micNotice: null })
}
