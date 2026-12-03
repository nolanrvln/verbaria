// Types des tables : uniquement l'état de l'élève. Les dates sont des horodatages (ms)
// pour que l'export JSON les restitue à l'identique.
import type { Lang, Level, WordId } from '../content/types'

export type Edition = 'uranographia' | 'toledo' | 'sidereus'

/** Ligne unique `app` : état technique de l'installation. */
export interface MetaRow {
  key: 'app'
  schemaVersion: number
  firstLaunchAt: number
  lastExportAt: number | null
  /** Stockage persistant accordé ; null tant que la question n'a pas été posée. */
  persisted: boolean | null
  /** Jours d'usage (AAAA-MM-JJ, heure locale), pour le rappel d'export. */
  usageDays: string[]
}

/** Ligne unique `global` : réglages communs à toutes les langues. */
export interface SettingsRow {
  key: 'global'
  activeLang: Lang | null
  lowMotion: boolean
  /** Avis sur l'audio envoyé à Google avant le premier usage du micro ; null tant qu'il n'a pas été montré. */
  micNotice: 'accepted' | 'declined' | null
}

export interface Placement {
  level: Level
  testedAt: number
  /**
   * Rang (ordre d'apprentissage) du point de départ. Les mots de rang inférieur sans carte
   * sont « présumés connus » (D11). null : premier mot du niveau (profils d'avant v3).
   */
  startRank: number | null
  /** Origine : « Je débute » ou test de niveau (v4). */
  source: 'beginner' | 'test'
}

/** Un profil par langue étudiée. */
export interface ProfileRow {
  lang: Lang
  edition: Edition
  placement: Placement | null
  prefs: Prefs
}

/**
 * Réglages propres à une langue : mots nouveaux par jour (0 à 20), révisions par séance
 * (20 à 200), voix choisie (nom, null = choix automatique) et vitesse de lecture (v4).
 */
export interface Prefs {
  newPerDay: number
  maxReviews: number
  voice: string | null
  speed: number
}

/** Les six exercices progressifs. */
export type Exercise = 1 | 2 | 3 | 4 | 5 | 6

/** États FSRS : 0 nouveau, 1 apprentissage, 2 révision, 3 réapprentissage. */
export type FsrsState = 0 | 1 | 2 | 3

/** Une carte par mot × exercice, créée au déblocage de l'exercice. */
export interface CardRow {
  wordId: WordId
  exercise: Exercise
  lang: Lang
  due: number
  stability: number
  difficulty: number
  scheduledDays: number
  learningSteps: number
  reps: number
  lapses: number
  state: FsrsState
  lastReview: number | null
  createdAt: number
}

/**
 * Verdict de la correction : juste, accent oublié, article manquant ou faux, presque
 * (Répétition : de 60 à 85 % des mots), faux.
 */
export type Verdict = 'ok' | 'accent' | 'article' | 'close' | 'wrong'
/** Indice demandé : 0 aucun, 1 initiales, 2 moitié des lettres. */
export type Hint = 0 | 1 | 2
/** Note FSRS : 1 à revoir, 2 difficile, 3 correct, 4 facile. */
export type Rating = 1 | 2 | 3 | 4

/** Chaque réponse donnée. */
export interface ReviewRow {
  id?: number
  wordId: WordId
  exercise: Exercise
  lang: Lang
  at: number
  verdict: Verdict
  hint: Hint
  rating: Rating
  durationMs: number
  /** Forme attendue quand la réponse est un synonyme accepté (« on attendait… »), sinon null. */
  expected: string | null
  /** Exercice réellement posé quand il diffère de la carte (Dictée posée comme Écrire), sinon null. */
  presented: Exercise | null
  /** La note vient d'une auto-évaluation (Répétition sans reconnaissance vocale). */
  selfRated: boolean
}

/** Un familier par langue (les autres champs viendront par migration). */
export interface FamiliarRow {
  lang: Lang
  name: string
  createdAt: number
}
