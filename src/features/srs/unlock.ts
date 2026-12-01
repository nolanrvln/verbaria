// Déblocage des exercices d'un mot (D4, R5) : un exercice s'ouvre quand le précédent est
// retenu. Les cartes ne sont créées qu'à ce moment-là.
import type { CardRow, Exercise } from '../../db/types'
import { EX, PROGRESSION } from './exercises'

/** « Retenu » : stabilité FSRS d'au moins 4 jours (un seul sens partout). */
export const RETAINED_DAYS = 4

export const isRetained = (card: CardRow | undefined): boolean =>
  card !== undefined && card.stability >= RETAINED_DAYS

/** Ce qu'il faut savoir d'un mot pour le débloquer, fourni par le registre d'exercices. */
export interface WordExercises {
  /** L'exercice existe pour ce mot (ex. pas de phrase à trous sans exemple). */
  exists: (exercise: Exercise) => boolean
  /** L'appli sait déjà le faire (J1 : Reconnaître et Écrire seulement). */
  available: (exercise: Exercise) => boolean
}

const byExercise = (cards: readonly CardRow[]) => new Map(cards.map((c) => [c.exercise, c]))

/**
 * Exercices à ouvrir maintenant pour un mot, d'après ses cartes. Un exercice qui
 * n'existe pas pour le mot compte comme franchi ; un exercice existant mais pas encore
 * disponible dans l'appli arrête la chaîne.
 */
export function exercisesToUnlock(cards: readonly CardRow[], word: WordExercises): Exercise[] {
  const have = byExercise(cards)
  if (!have.has(EX.recognize)) return []
  const out: Exercise[] = []
  for (let i = 1; i < PROGRESSION.length; i++) {
    const prev = PROGRESSION[i - 1] as Exercise
    const ex = PROGRESSION[i] as Exercise
    const prevPassed = !word.exists(prev) || isRetained(have.get(prev))
    if (!prevPassed) break
    if (!word.exists(ex)) continue
    if (!word.available(ex)) break
    if (!have.has(ex)) {
      out.push(ex)
      break
    }
  }
  // Conjugaison : s'ouvre quand Écrire est retenu (verbes conjugables)
  const conj = EX.conjugation
  if (
    word.exists(conj) &&
    word.available(conj) &&
    !have.has(conj) &&
    isRetained(have.get(EX.write))
  ) {
    out.push(conj)
  }
  return out
}

/** Un exercice débloqué arrive le lendemain, pas dans la même séance. */
export const UNLOCK_DELAY_MS = 24 * 3600e3
