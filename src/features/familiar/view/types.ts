// Interface stable du dessin du familier (D6) : le reste de l'appli ne connaît qu'elle.
// Le dessin final (V2) ne remplacera que son implémentation (`provisional/`).
import type { Chroma, Stage } from '../../../db/types'
import type { Species } from '../species'

export type Mood = 'awake' | 'asleep'
export type Reaction = 'none' | 'ok' | 'close' | 'wrong' | 'evolution'

export interface FigureProps {
  species: Species
  stage: Stage
  chroma: Chroma
  mood: Mood
  /** Réaction jouée à l'affichage (la rejouer : recréer le composant). */
  reaction: Reaction
  /** Accessoire porté : toujours vide en V1. */
  accessory: null
  /** Côté du carré, en pixels. */
  size: number
  lowMotion: boolean
}
