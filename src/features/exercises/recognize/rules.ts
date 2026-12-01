// Reconnaître : choisir le sens parmi 4 propositions.
// Pièges du même thème, de préférence du même type ; jamais deux traductions communes (R4).
import type { Word } from '../../../content/types'
import type { LangContent } from '../../../content/load'
import { shuffle } from '../shuffle'
import { shareTranslation } from '../synonyms'
import type { BaseQuestion, ExerciseRules } from '../types'

export interface RecognizeQuestion extends BaseQuestion {
  kind: 'choice'
  prompt: string
  choices: string[]
}

export const label = (w: Word): string => w.native.join(' / ')

export const CHOICES = 4

/** Les pièges, par ordre de préférence : thème et type, thème, type, le reste. */
export function distractors(
  word: Word,
  content: LangContent,
  rng: () => number,
  count = CHOICES - 1
): Word[] {
  const others = content.words.filter((w) => w.id !== word.id)
  const sameTheme = (w: Word) => w.theme === word.theme
  const sameType = (w: Word) => w.type === word.type
  const tiers = [
    others.filter((w) => sameTheme(w) && sameType(w)),
    others.filter((w) => sameTheme(w) && !sameType(w)),
    others.filter((w) => !sameTheme(w) && sameType(w)),
    others.filter((w) => !sameTheme(w) && !sameType(w))
  ]
  const picked: Word[] = []
  for (const tier of tiers) {
    for (const w of shuffle(tier, rng)) {
      if (picked.length >= count) return picked
      if ([word, ...picked].some((p) => shareTranslation(p, w) || label(p) === label(w))) continue
      picked.push(w)
    }
  }
  return picked
}

export const recognize: ExerciseRules<RecognizeQuestion> = {
  exists: () => true,
  build(word, { content, rng }) {
    const solution = label(word)
    return {
      word,
      kind: 'choice',
      prompt: word.target[0] ?? '',
      choices: shuffle([solution, ...distractors(word, content, rng).map(label)], rng),
      solution,
      speakText: word.target[0] ?? ''
    }
  },
  grade(question, { input }) {
    return { verdict: input === question.solution ? 'ok' : 'wrong', expected: null }
  }
}
