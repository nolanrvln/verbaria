// Conversion des placements d'avant v5 (D15). Elle demande le contenu, que la migration de
// la base ne peut pas charger : elle tourne au démarrage et après un import. Idempotente.
import { loadContent } from '../../content/load'
import type { VerbariaDb } from '../../db/db'
import { convertPlacement } from './rules'

export async function convertPlacements(db: VerbariaDb) {
  for (const profile of await db.profiles.toArray()) {
    const placement = profile.placement
    if (!placement || placement.presumedKnown !== null) continue
    const content = await loadContent(profile.lang)
    const cards = await db.cards.where('lang').equals(profile.lang).toArray()
    const carded = new Set(cards.map((c) => c.wordId))
    await db.profiles.put({
      ...profile,
      placement: convertPlacement(placement, content.words, carded)
    })
  }
}
