// Données de la Nuit pour une langue : séance du soir, aperçu du ciel, dernier mot.
import { loadContent } from '../../content/load'
import type { Word } from '../../content/types'
import type { VerbariaDb } from '../../db/db'
import type { ProfileRow } from '../../db/types'
import { loadFamiliar, type FamiliarState } from '../familiar/store'
import { presumedSet } from '../placement/rules'
import { prepareSession, type Prepared } from '../session/store'
import { skyOverview, type SkyOverview } from '../stats/sky'

export interface NightData {
  plan: Prepared
  sky: SkyOverview
  lastWord: Word | null
  /** null : le familier ne s'est pas encore éveillé. */
  familiar: FamiliarState | null
}

export async function loadNight(
  db: VerbariaDb,
  profile: ProfileRow,
  now: number
): Promise<NightData> {
  const content = await loadContent(profile.lang)
  const cards = await db.cards.where('lang').equals(profile.lang).toArray()
  const plan = await prepareSession(db, content, profile, now)
  const sky = skyOverview(content, cards, presumedSet(profile.placement))
  const last = await db.reviews.where('lang').equals(profile.lang).last()
  const familiar = await loadFamiliar(db, content, now)
  return { plan, sky, lastWord: (last && content.byId.get(last.wordId)) ?? null, familiar }
}
