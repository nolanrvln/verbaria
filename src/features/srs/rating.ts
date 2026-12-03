// Note FSRS déduite de la correction (pas d'auto-évaluation).
// R3 : le temps peut faire passer « Bien » à « Facile » (ou à « Difficile » si la réponse
// est lente), mais jamais une bonne réponse en échec. Le seuil dépend du type d'exercice
// et, pour une saisie, de la longueur de la réponse attendue.
import type { Hint, Rating, Verdict } from '../../db/types'

/** QCM, saisie, ou parole (Répétition : le temps ne compte pas). */
export type AnswerKind = 'choice' | 'typed' | 'spoken'

export const RATING = { again: 1, hard: 2, good: 3, easy: 4 } as const satisfies Record<
  string,
  Rating
>

export interface Timing {
  /** Sous ce temps : « Facile ». */
  fastMs: number
  /** Au-delà : « Difficile ». */
  slowMs: number
}

/** QCM : seuils du prototype (3 s, 10 s). Saisie : 2 s + 0,4 s par lettre, lent à 10/3 du seuil. */
export function timing(kind: AnswerKind, expectedLength: number): Timing {
  if (kind === 'choice') return { fastMs: 3000, slowMs: 10000 }
  const fastMs = 2000 + 400 * Math.max(1, expectedLength)
  return { fastMs, slowMs: Math.round((fastMs * 10) / 3) }
}

export interface Graded {
  verdict: Verdict
  hint: Hint
  durationMs: number
  kind: AnswerKind
  /** Longueur de la réponse attendue (saisie). */
  expectedLength: number
}

export function rate({ verdict, hint, durationMs, kind, expectedLength }: Graded): Rating {
  if (verdict === 'wrong') return RATING.again
  // Accent oublié, article manquant, presque ou indice : « presque »
  if (verdict !== 'ok' || hint > 0) return RATING.hard
  // Répétition : juste → Bien, sans tenir compte du temps
  if (kind === 'spoken') return RATING.good
  const { fastMs, slowMs } = timing(kind, expectedLength)
  if (durationMs < fastMs) return RATING.easy
  if (durationMs > slowMs) return RATING.hard
  return RATING.good
}
