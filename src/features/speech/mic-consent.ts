// Avis unique avant la première utilisation du micro (D5) : l'audio passe par Google.
// Le choix est gardé dans les réglages ; un refus du micro par le navigateur vaut pour
// toute la session de l'appli.
import type { VerbariaDb } from '../../db/db'
import type { SettingsRow } from '../../db/types'

export type MicNotice = SettingsRow['micNotice']

let deniedThisRun = false

export const micDenied = () => deniedThisRun
export const markMicDenied = () => {
  deniedThisRun = true
}

export async function readMicNotice(db: VerbariaDb): Promise<MicNotice> {
  return (await db.settings.get('global'))?.micNotice ?? null
}

export async function saveMicNotice(db: VerbariaDb, choice: 'accepted' | 'declined') {
  await db.settings.update('global', { micNotice: choice })
}
