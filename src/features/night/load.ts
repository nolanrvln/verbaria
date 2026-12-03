// Données de la Nuit pour une langue : séance du soir, aperçu du ciel, dernier mot.
import { loadContent } from '../../content/load'
import type { Word } from '../../content/types'
import type { VerbariaDb } from '../../db/db'
import type { ProfileRow } from '../../db/types'
import { startRankOf } from '../placement/rules'
import { prepareSession, type Prepared } from '../session/store'
import { skyOverview, type SkyOverview } from '../stats/sky'

export interface NightData {
  plan: Prepared
  sky: SkyOverview
  lastWord: Word | null
}

export async function loadNight(
  db: VerbariaDb,
  profile: ProfileRow,
  now: number
): Promise<NightData> {
  const content = await loadContent(profile.lang)
  const cards = await db.cards.where('lang').equals(profile.lang).toArray()
  const plan = await prepareSession(db, content, profile, now)
  const sky = skyOverview(content, cards, startRankOf(profile.placement, content.words))
  const last = await db.reviews.where('lang').equals(profile.lang).last()
  return { plan, sky, lastWord: (last && content.byId.get(last.wordId)) ?? null }
}
