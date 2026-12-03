// Composant de chaque exercice. Ajouter un exercice : son dossier, une ligne dans
// catalog.ts (règles) et une ligne ici (affichage).
import type { Component } from 'svelte'
import type { Exercise } from '../../db/types'
import type { Lang } from '../../content/types'
import type { Texts } from '../../texts'
import { EX } from '../srs/exercises'
import ClozeView from './cloze/ClozeView.svelte'
import ConjugationView from './conjugation/ConjugationView.svelte'
import DictationView from './dictation/DictationView.svelte'
import EchoView from './echo/EchoView.svelte'
import RecognizeView from './recognize/RecognizeView.svelte'
import type { BaseQuestion, Submission } from './types'
import WriteView from './write/WriteView.svelte'

export interface QuestionProps<Q extends BaseQuestion = BaseQuestion> {
  question: Q
  lang: Lang
  texts: Texts
  /** Réponse donnée : le composant se fige en attendant la suite. */
  locked: boolean
  canListen: boolean
  onsubmit: (submission: Submission) => void
  /** Le chronomètre part maintenant (questions `timerAfterSpeech`). */
  onstart?: () => void
}

// Chaque composant attend sa propre question ; SessionScreen lui passe toujours celle
// construite par les règles du même exercice, d'où cette seule conversion de type.
const VIEWS: Partial<Record<Exercise, Component<QuestionProps>>> = {
  [EX.recognize]: RecognizeView as unknown as Component<QuestionProps>,
  [EX.write]: WriteView as unknown as Component<QuestionProps>,
  [EX.cloze]: ClozeView as unknown as Component<QuestionProps>,
  [EX.dictation]: DictationView as unknown as Component<QuestionProps>,
  [EX.echo]: EchoView as unknown as Component<QuestionProps>,
  [EX.conjugation]: ConjugationView as unknown as Component<QuestionProps>
}

export const viewFor = (exercise: Exercise): Component<QuestionProps> | undefined => VIEWS[exercise]
