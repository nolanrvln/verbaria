// Ce qui dépend de la langue étudiée : voix, attribut `lang` du champ, barre d'accents.
import type { Lang } from './types'

export interface LangInfo {
  /** Nom en français. */
  name: string
  /** Code BCP 47 de la voix et du champ de saisie. */
  bcp47: string
  /** Touches de la barre d'accents. */
  accents: readonly string[]
}

export const LANG_INFO: Record<Lang, LangInfo> = {
  es: {
    name: 'Espagnol',
    bcp47: 'es-ES',
    accents: ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡']
  },
  it: {
    name: 'Italien',
    bcp47: 'it-IT',
    accents: ['à', 'è', 'é', 'ì', 'ò', 'ù']
  }
}
