// Écran de démonstration : chaque exercice sur un mot tiré au sort, sans rien enregistrer.
import type { LangContent } from '../../content/load'
import type { Word } from '../../content/types'
import type { Exercise } from '../../db/types'
import { rulesFor } from '../exercises/catalog'
import type { BaseQuestion, Submission } from '../exercises/types'
import type { Outcome } from '../session/run.svelte'
import { rate } from '../srs/rating'

/** Un mot pour lequel l'exercice existe, tiré au sort (null s'il n'y en a aucun). */
export function demoWord(content: LangContent, exercise: Exercise, rng: () => number): Word | null {
  const rules = rulesFor(exercise)
  if (!rules) return null
  // Départ au hasard, puis premier mot qui convient (sans tester tout le contenu)
  const words = content.words
  const start = Math.floor(rng() * words.length)
  for (let k = 0; k < words.length; k++) {
    const w = words[(start + k) % words.length]
    if (w && rules.exists(w, content)) return w
  }
  return null
}

export function demoQuestion(
  content: LangContent,
  exercise: Exercise,
  rng: () => number,
  hasVoice: boolean
): BaseQuestion | null {
  const word = demoWord(content, exercise, rng)
  const rules = rulesFor(exercise)
  if (!word || !rules) return null
  return rules.build(word, { content, rng, hasVoice, learnerLevel: 'A1' })
}

/** Correction et note, comme en séance, mais rien n'est enregistré. */
export function demoOutcome(
  exercise: Exercise,
  question: BaseQuestion,
  submission: Submission,
  durationMs: number
): Outcome | null {
  const rules = rulesFor(exercise)
  if (!rules) return null
  const correction = rules.grade(question, submission)
  const rating = rate({
    verdict: correction.verdict,
    hint: submission.hint,
    durationMs,
    kind: question.kind,
    expectedLength: question.solution.length
  })
  return { correction, hint: submission.hint, rating, unlocked: [], light: 0 }
}
