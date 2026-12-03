// Types du contenu livré avec l'appli. Le contenu n'entre jamais dans IndexedDB :
// la base ne garde que l'état de l'élève, référencé par l'identifiant `langue:mot`.

export const LANGS = ['es', 'it'] as const
export type Lang = (typeof LANGS)[number]

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const
export type Level = (typeof LEVELS)[number]

/** Identifiant stable d'un mot : `es:el perro`, `it:la casa`. */
export type WordId = `${Lang}:${string}`

export interface Word {
  id: WordId
  lang: Lang
  level: Level
  theme: string
  /** n, v, adj, adv, prep, pron, det, conj, num, expr */
  type: string
  rank: number
  /** Réponses acceptées dans la langue étudiée. */
  target: string[]
  /** Traductions acceptées en français. */
  native: string[]
  ex: string
  exFr: string
}

export interface ConjugationEngine {
  PERSONS: string[]
  TENSES: Record<string, string>
  TENSES_BY_LEVEL: Record<Level, string[]>
  tensesUpTo(level: Level): string[]
  /** Six formes (null pour une personne absente, comme « yo » à l'impératif), ou null. */
  conjugate(infinitive: string, tense?: string): (string | null)[] | null
}

export const isLang = (value: unknown): value is Lang =>
  typeof value === 'string' && (LANGS as readonly string[]).includes(value)
