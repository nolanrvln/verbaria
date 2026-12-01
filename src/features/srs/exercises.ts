// Identifiants des exercices (colonne `exercise` des cartes) et ordre de progression.
import type { Exercise } from '../../db/types'

export const EX = {
  recognize: 1,
  write: 2,
  cloze: 3,
  dictation: 4,
  echo: 5,
  conjugation: 6
} as const satisfies Record<string, Exercise>

/** Chaîne de déblocage : chaque exercice s'ouvre quand le précédent est franchi. */
export const PROGRESSION: readonly Exercise[] = [
  EX.recognize,
  EX.write,
  EX.cloze,
  EX.dictation,
  EX.echo
]
