// Dictée : écrire le mot qu'on entend. Ses formes acceptées comptent, pas ses synonymes.
// Le chronomètre part à la fin de la lecture. Sans voix pour la langue, la question est
// posée comme « Écrire » (D12), avec ses synonymes, et la réponse garde EX.write.
import { EX } from '../../srs/exercises'
import type { BaseQuestion, ExerciseRules } from '../types'
import { gradeWrite, write, type WriteQuestion } from '../write/rules'

export interface DictationQuestion extends BaseQuestion {
  kind: 'typed'
  accepted: string[]
}

/** Dictée, ou Écrire quand il n'y a pas de voix (`presented` = EX.write). */
export type DictationOrWrite = DictationQuestion | WriteQuestion

export const isPosedAsWrite = (q: DictationOrWrite): q is WriteQuestion => q.presented === EX.write

export const dictation: ExerciseRules<DictationOrWrite> = {
  exists: () => true,
  build(word, ctx) {
    if (!ctx.hasVoice) return { ...write.build(word, ctx), presented: EX.write }
    const solution = word.target[0] ?? ''
    return {
      word,
      kind: 'typed',
      accepted: word.target,
      solution,
      speakText: solution,
      timerAfterSpeech: true
    }
  },
  grade: (q, { input }) =>
    isPosedAsWrite(q)
      ? write.grade(q, { input, hint: 0 })
      : gradeWrite({ accepted: q.accepted, synonyms: [], solution: q.solution }, input)
}
