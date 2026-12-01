// Contrat commun des exercices : chacun dit s'il existe pour un mot, construit sa
// question, corrige la réponse et fournit son composant (voir registry.ts).
import type { Hint, Verdict } from '../../db/types'
import type { Word } from '../../content/types'
import type { LangContent } from '../../content/load'
import type { AnswerKind } from '../srs/rating'

export interface BuildContext {
  content: LangContent
  rng: () => number
}

export interface BaseQuestion {
  word: Word
  kind: AnswerKind
  /** Bonne réponse affichée au retour. */
  solution: string
  /** Texte lu par la voix. */
  speakText: string
}

export interface Submission {
  input: string
  hint: Hint
}

export interface Correction {
  verdict: Verdict
  /** Synonyme accepté : la forme qu'on attendait (« on attendait… »), sinon null. */
  expected: string | null
}

export interface ExerciseRules<Q extends BaseQuestion> {
  exists(word: Word, content: LangContent): boolean
  build(word: Word, ctx: BuildContext): Q
  grade(question: Q, submission: Submission): Correction
}
