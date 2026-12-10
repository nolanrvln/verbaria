// Aperçu du ciel en chiffres (la carte de J2d le remplacera) et constellations achevées.
import type { LangContent } from '../../content/load'
import type { Word, WordId } from '../../content/types'
import type { CardRow } from '../../db/types'
import { isPresumedKnown } from '../placement/rules'
import { isComet, isWrittenUnaided } from '../srs/mastery'

export const cardsByWord = (cards: readonly CardRow[]): Map<WordId, CardRow[]> => {
  const out = new Map<WordId, CardRow[]>()
  for (const c of cards) out.set(c.wordId, [...(out.get(c.wordId) ?? []), c])
  return out
}

/**
 * Constellation achevée : tous les mots du thème sont « écrits sans aide » (D4) ou
 * présumés connus (D11). Définition unique, reprise par la carte (J2d) et les
 * accessoires offerts (V2).
 */
export function isConstellationComplete(
  words: readonly Word[],
  cards: ReadonlyMap<WordId, readonly CardRow[]>,
  presumed: ReadonlySet<WordId>
): boolean {
  return (
    words.length > 0 &&
    words.every((w) => {
      const own = cards.get(w.id) ?? []
      return isWrittenUnaided(own) || isPresumedKnown(w, presumed, own.length > 0)
    })
  )
}

export interface SkyOverview {
  /** Étoiles découvertes : mots avec au moins une carte. */
  discovered: number
  /** Constellations achevées, sur le nombre de thèmes. */
  complete: number
  constellations: number
  comets: number
}

export function skyOverview(
  content: LangContent,
  cards: readonly CardRow[],
  presumed: ReadonlySet<WordId>
): SkyOverview {
  const known = cards.filter((c) => content.byId.has(c.wordId))
  const byWord = cardsByWord(known)
  let complete = 0
  for (const words of content.byTheme.values())
    if (isConstellationComplete(words, byWord, presumed)) complete++
  return {
    discovered: byWord.size,
    complete,
    constellations: content.byTheme.size,
    comets: known.filter(isComet).length
  }
}
