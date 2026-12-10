// Espèce du familier, déduite de la langue : le lynx pour l'espagnol, la chevêche pour
// l'italien. Chacune a un exercice préféré, qui rapporte 50 % de lumière en plus.
import type { Lang } from '../../content/types'
import type { Exercise } from '../../db/types'
import { EX } from '../srs/exercises'

export type Species = 'lynx' | 'owl'

export const SPECIES_OF: Record<Lang, Species> = { es: 'lynx', it: 'owl' }

/** Exercice préféré : Reconnaître pour le lynx, Dictée pour la chevêche. */
export const PREFERRED: Record<Species, Exercise> = { lynx: EX.recognize, owl: EX.dictation }
