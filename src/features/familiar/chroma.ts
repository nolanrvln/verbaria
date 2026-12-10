// Chroma du familier : tiré à l'éveil, offert à 30 nuits d'affilée (une seule fois, D14),
// et 5 % de chances de monter d'un cran après une séance parfaite.
import type { Chroma } from '../../db/types'

/** Tirage à l'éveil : 85 % normal, 13 % rare, 2 % très rare. */
export function rollChroma(rng: () => number): Chroma {
  const r = rng()
  return r < 0.02 ? 2 : r < 0.15 ? 1 : 0
}

/** Nuits d'affilée qui rendent rare un familier normal. */
export const STREAK_DAYS = 30
export const streakGrantKey = (lang: string) => `${lang}:chroma:serie-${STREAK_DAYS}`

/** Chroma après la série : un familier normal devient rare ; null si rien ne change. */
export const streakChroma = (chroma: Chroma, streak: number): Chroma | null =>
  streak >= STREAK_DAYS && chroma === 0 ? 1 : null

/** Séance parfaite : au moins 30 réponses, toutes justes et sans indice. */
export const PERFECT_MIN_ANSWERS = 30
export const PERFECT_CHANCE = 0.05

export const isPerfect = (answers: number, ok: number): boolean =>
  answers >= PERFECT_MIN_ANSWERS && ok === answers

/** Chroma après une séance parfaite : monte d'un cran avec 5 % de chances ; sinon null. */
export function perfectChroma(chroma: Chroma, rng: () => number): Chroma | null {
  if (chroma >= 2 || rng() >= PERFECT_CHANCE) return null
  return (chroma + 1) as Chroma
}
