// Magnitude d'un mot (D4), comètes et « mots écrits sans aide ».
import type { CardRow, Exercise } from '../../db/types'
import { EX, PROGRESSION } from './exercises'
import { isRetained } from './unlock'

/** Stabilité (jours) au-delà de laquelle une carte compte comme maîtrisée. */
export const MASTERED_DAYS = 21
/** Échecs à partir desquels une carte devient une comète. */
export const COMET_LAPSES = 6

/**
 * 7 = jamais vu ; une magnitude de moins par exercice retenu (un exercice qui n'existe
 * pas pour le mot compte comme franchi) ; 1 = toutes les cartes hors conjugaison à au
 * moins 21 jours de stabilité.
 */
export function magnitude(
  cards: readonly CardRow[],
  exists: (exercise: Exercise) => boolean
): number {
  if (cards.length === 0) return 7
  const have = new Map(cards.map((c) => [c.exercise, c]))
  const steps = PROGRESSION.filter((ex) => exists(ex))
  const mastered = steps.every((ex) => (have.get(ex)?.stability ?? 0) >= MASTERED_DAYS)
  if (mastered) return 1
  const passed = PROGRESSION.filter((ex) => !exists(ex) || isRetained(have.get(ex))).length
  return Math.max(2, 7 - passed)
}

/** Comète (D12) : ratée au moins 6 fois et stabilité encore sous 21 jours. */
export const isComet = (card: CardRow): boolean =>
  card.lapses >= COMET_LAPSES && card.stability < MASTERED_DAYS

/** Comète capturée : ratée au moins 6 fois, mais sa stabilité a atteint 21 jours. */
export const isCapturedComet = (card: CardRow): boolean =>
  card.lapses >= COMET_LAPSES && card.stability >= MASTERED_DAYS

/** Le mot s'écrit sans aide quand sa carte Écrire est retenue. */
export const isWrittenUnaided = (cards: readonly CardRow[]): boolean =>
  isRetained(cards.find((c) => c.exercise === EX.write))
