// Lumière du familier (D13) : jamais stockée, calculée à partir des réponses et des
// séances terminées. Changer un multiplicateur recalcule tout de façon cohérente.
import type { Exercise, ReviewRow } from '../../db/types'
import { dotOf, type Dot } from '../session/run.svelte'
import { EX } from '../srs/exercises'
import { PREFERRED, type Species } from './species'

/** Lumière de base selon le résultat : juste, presque (accent, article, indice), faux. */
export const BASE_LIGHT: Record<Exclude<Dot, null>, number> = { ok: 10, close: 5, wrong: 1 }

/** Multiplicateur selon l'exercice réellement présenté. */
export const EXERCISE_FACTOR: Record<Exercise, number> = {
  [EX.recognize]: 1,
  [EX.write]: 1.3,
  [EX.cloze]: 1.4,
  [EX.dictation]: 1.6,
  [EX.echo]: 1.7,
  [EX.conjugation]: 1.5
}

/** Bonus de l'exercice préféré du familier. */
export const PREFERRED_FACTOR = 1.5
/** Lumière d'une séance terminée (menée jusqu'au bilan). */
export const SESSION_LIGHT = 20

export type LightAnswer = Pick<ReviewRow, 'verdict' | 'hint' | 'exercise' | 'presented'>

/** Lumière d'une réponse, arrondie à l'unité (c'est le « +13 » affiché en séance). */
export function answerLight(answer: LightAnswer, species: Species): number {
  const shown = answer.presented ?? answer.exercise
  const preferred = shown === PREFERRED[species] ? PREFERRED_FACTOR : 1
  const base = BASE_LIGHT[dotOf(answer.verdict, answer.hint)]
  return Math.round(base * EXERCISE_FACTOR[shown] * preferred)
}

/** Lumière totale : réponses de la langue plus 20 par séance terminée. */
export function totalLight(
  answers: readonly LightAnswer[],
  sessions: number,
  species: Species
): number {
  let sum = sessions * SESSION_LIGHT
  for (const a of answers) sum += answerLight(a, species)
  return sum
}
