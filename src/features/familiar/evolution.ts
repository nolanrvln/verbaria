// Évolution du familier : cinq stades. Passer au stade n demande la lumière du stade et
// la moitié des mots du niveau précédent « écrits sans aide » (D4) ou présumés connus (D11).
// Le stade est stocké et ne recule jamais (D13) ; une évolution au plus par fin de séance.
import type { LangContent } from '../../content/load'
import type { Level, WordId } from '../../content/types'
import type { CardRow, Stage } from '../../db/types'
import { isPresumedKnown } from '../placement/rules'
import { isWrittenUnaided } from '../srs/mastery'

export interface StageRule {
  light: number
  /** Niveau dont la moitié des mots doit s'écrire sans aide. */
  level: Level
}

/** Conditions des stades 1 à 4 (index 0 : stade 1). */
export const STAGE_RULES: readonly StageRule[] = [
  { light: 8000, level: 'A1' },
  { light: 30000, level: 'A2' },
  { light: 70000, level: 'B1' },
  { light: 120000, level: 'B2' }
]
export const WRITTEN_SHARE = 0.5
/** Les deux conditions à 90 % : le conseil « l'évolution est proche ». */
export const NEAR_RATIO = 0.9
export const LAST_STAGE: Stage = 4

/** Part des mots du niveau écrits sans aide ou présumés connus. */
export function writtenShare(
  content: LangContent,
  level: Level,
  cards: ReadonlyMap<WordId, readonly CardRow[]>,
  presumed: ReadonlySet<WordId>
): number {
  const words = content.words.filter((w) => w.level === level)
  if (words.length === 0) return 0
  const done = words.filter((w) => {
    const own = cards.get(w.id) ?? []
    return isWrittenUnaided(own) || isPresumedKnown(w, presumed, own.length > 0)
  }).length
  return done / words.length
}

export interface Progress {
  /** Stade visé et ses conditions. */
  stage: Stage
  rule: StageRule
  light: number
  share: number
  /** Avancement de chaque condition, de 0 à 1. */
  lightRatio: number
  shareRatio: number
}

/** Avancement vers le stade suivant ; null au dernier stade. `share` : part du niveau visé. */
export function progressOf(stage: Stage, light: number, share: number): Progress | null {
  const rule = STAGE_RULES[stage]
  if (stage >= LAST_STAGE || !rule) return null
  return {
    stage: (stage + 1) as Stage,
    rule,
    light,
    share,
    lightRatio: Math.min(1, light / rule.light),
    shareRatio: Math.min(1, share / WRITTEN_SHARE)
  }
}

/** Les deux conditions sont remplies. */
export const canEvolve = (p: Progress | null): p is Progress =>
  p !== null && p.lightRatio >= 1 && p.shareRatio >= 1

/** Les deux conditions du stade suivant sont à 90 % ou plus. */
export const isEvolutionNear = (p: Progress | null): boolean =>
  p !== null && p.lightRatio >= NEAR_RATIO && p.shareRatio >= NEAR_RATIO
