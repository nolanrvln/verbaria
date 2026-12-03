// Contrat commun des exercices : chacun dit s'il existe pour un mot, construit sa
// question, corrige la réponse et fournit son composant (voir registry.ts).
import type { Exercise, Hint, Verdict } from '../../db/types'
import type { Level, Word } from '../../content/types'
import type { LangContent } from '../../content/load'
import type { AnswerKind } from '../srs/rating'

export interface BuildContext {
  content: LangContent
  rng: () => number
  /** Une voix de synthèse existe pour la langue (sinon la Dictée est posée comme Écrire, D12). */
  hasVoice: boolean
  /** Niveau de l'élève : plus haut niveau où il a une carte Reconnaître (règle du prototype). */
  learnerLevel: Level
}

export interface BaseQuestion {
  word: Word
  kind: AnswerKind
  /** Bonne réponse affichée au retour. */
  solution: string
  /** Texte lu par la voix. */
  speakText: string
  /** Exercice réellement posé quand il diffère de la carte (Dictée posée comme Écrire). */
  presented?: Exercise
  /** Le chronomètre part à la fin de la lecture (la vue appelle `onstart`). */
  timerAfterSpeech?: boolean
}

export interface Submission {
  input: string
  hint: Hint
  /** Répétition : autres transcriptions proposées par la reconnaissance vocale. */
  alternatives?: string[]
  /** Auto-évaluation (« Bien dit », « Presque », « Raté ») : le verdict choisi par l'élève. */
  selfVerdict?: Verdict
}

/** Un mot de la phrase attendue, entendu ou manqué (souligné au retour). */
export interface Mark {
  word: string
  ok: boolean
}

export interface Correction {
  verdict: Verdict
  /** Synonyme accepté : la forme qu'on attendait (« on attendait… »), sinon null. */
  expected: string | null
  /** Répétition notée par la reconnaissance : mots entendus ou manqués. */
  marks?: Mark[]
  /** Répétition : ce que le micro a entendu. */
  heard?: string
}

export interface ExerciseRules<Q extends BaseQuestion> {
  exists(word: Word, content: LangContent): boolean
  build(word: Word, ctx: BuildContext): Q
  grade(question: Q, submission: Submission): Correction
}
