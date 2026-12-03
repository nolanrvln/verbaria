// Répétition : écouter la phrase d'exemple et la redire au micro. Elle n'existe que si le
// mot a une phrase d'exemple. Notée par la reconnaissance vocale (≥ 85 % juste, ≥ 60 %
// presque), ou par l'élève lui-même (« Bien dit », « Presque », « Raté »). Le temps ne
// compte pas : juste → Bien, presque → Difficile, faux → À revoir (rate, kind 'spoken').
import { compareSpeech, verdictOfScore } from '../../speech/compare'
import type { BaseQuestion, ExerciseRules } from '../types'

export interface EchoQuestion extends BaseQuestion {
  kind: 'spoken'
  sentence: string
  translation: string
}

export const echo: ExerciseRules<EchoQuestion> = {
  exists: (word) => word.ex.trim() !== '',
  build: (word) => ({
    word,
    kind: 'spoken',
    sentence: word.ex,
    translation: word.exFr,
    solution: word.ex,
    speakText: word.ex
  }),
  grade(q, { input, alternatives, selfVerdict }) {
    if (selfVerdict) return { verdict: selfVerdict, expected: null }
    const heard = [input, ...(alternatives ?? [])].filter((h) => h.trim())
    const match = compareSpeech(q.sentence, heard, q.word.lang)
    return {
      verdict: verdictOfScore(match.score),
      expected: null,
      marks: match.words.map((w) => ({ word: w.text, ok: w.ok })),
      heard: match.heard
    }
  }
}
