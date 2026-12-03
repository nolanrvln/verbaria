// Règles des exercices disponibles, sans composants (utilisables hors navigateur).
// Ajouter un exercice : son dossier, une ligne ici et une ligne dans registry.ts.
import type { Exercise } from '../../db/types'
import type { Word } from '../../content/types'
import type { LangContent } from '../../content/load'
import { EX } from '../srs/exercises'
import type { WordExercises } from '../srs/unlock'
import { cloze } from './cloze/rules'
import { conjugation } from './conjugation/rules'
import { dictation } from './dictation/rules'
import { echo } from './echo/rules'
import { recognize } from './recognize/rules'
import type { BaseQuestion, ExerciseRules } from './types'
import { write } from './write/rules'

const RULES: Partial<Record<Exercise, ExerciseRules<BaseQuestion>>> = {
  [EX.recognize]: recognize,
  [EX.write]: write,
  [EX.cloze]: cloze as ExerciseRules<BaseQuestion>,
  [EX.dictation]: dictation as ExerciseRules<BaseQuestion>,
  [EX.echo]: echo as ExerciseRules<BaseQuestion>,
  [EX.conjugation]: conjugation as ExerciseRules<BaseQuestion>
}

export const rulesFor = (exercise: Exercise): ExerciseRules<BaseQuestion> | undefined =>
  RULES[exercise]

/**
 * Exercices d'un mot. Un exercice pas encore programmé est supposé exister : il ne
 * compte donc pas comme franchi pour la magnitude, et il arrête le déblocage.
 */
export function wordExercises(word: Word, content: LangContent): WordExercises {
  return {
    exists: (ex) => rulesFor(ex)?.exists(word, content) ?? true,
    available: (ex) => rulesFor(ex) !== undefined
  }
}
