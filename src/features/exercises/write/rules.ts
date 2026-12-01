// Écrire : écrire le mot à partir du français.
// Un synonyme du contenu (même traduction) est jugé juste, avec « on attendait… » (R4).
import type { Word } from '../../../content/types'
import type { Hint, Verdict } from '../../../db/types'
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

const isLetter = (ch: string | undefined) => ch !== undefined && /\p{L}/u.test(ch)

/**
 * Indice progressif : 1 = initiale de chaque mot (« e_ p____ »), 2 = une lettre sur deux
 * en plus (« e_ p_r_o »), comme le prototype. Écart voulu : l'initiale est la première
 * lettre après un signe (« ¿q__ », « l'a____ »), là où le prototype masquait « q » et « a ».
 */
export function hintText(answer: string, level: Hint): string {
  if (level === 0) return ''
  return answer
    .split(' ')
    .map((w) => {
      const chars = [...w]
      return chars
        .map((ch, i) => {
          if (!isLetter(ch) || !isLetter(chars[i - 1])) return ch
          return level >= 2 && i % 2 === 0 ? ch : '_'
        })
        .join('')
    })
    .join(' ')
}

export function gradeWrite(question: WriteQuestion, input: string): Correction {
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
