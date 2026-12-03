// Écrire : écrire le mot à partir du français.
// Un synonyme du contenu (même traduction) est jugé juste, avec « on attendait… » (R4).
import type { Word } from '../../../content/types'
import type { Verdict } from '../../../db/types'
import { better, check } from '../normalize'
import { synonymsOf } from '../synonyms'
import type { BaseQuestion, Correction, ExerciseRules } from '../types'

export interface WriteQuestion extends BaseQuestion {
  kind: 'typed'
  prompt: string
  accepted: string[]
  /** Synonymes acceptés, avec leurs formes. */
  synonyms: { solution: string; accepted: string[] }[]
}

export { hintText } from '../typed/hint'

/** Correction d'une saisie : formes acceptées, puis synonymes (liste vide : aucun). */
export function gradeWrite(
  question: Pick<WriteQuestion, 'accepted' | 'synonyms' | 'solution'>,
  input: string
): Correction {
  const own = check(input, question.accepted)
  if (own === 'ok') return { verdict: 'ok', expected: null }
  let best: Verdict = own
  let expected: string | null = null
  for (const syn of question.synonyms) {
    const v = check(input, syn.accepted)
    if (better(best, v) !== best) {
      best = v
      expected = question.solution
    }
  }
  return { verdict: best, expected }
}

const solutionOf = (w: Word) => w.target[0] ?? ''

export const write: ExerciseRules<WriteQuestion> = {
  exists: () => true,
  build(word, { content }) {
    return {
      word,
      kind: 'typed',
      prompt: word.native.join(' / '),
      accepted: word.target,
      synonyms: synonymsOf(word, content).map((w) => ({
        solution: solutionOf(w),
        accepted: w.target
      })),
      solution: solutionOf(word),
      speakText: solutionOf(word)
    }
  },
  grade: (question, { input }) => gradeWrite(question, input)
}
