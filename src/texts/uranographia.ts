// Édition de base. Toute clé du catalogue doit exister ici : une clé manquante
// est une erreur de compilation (`satisfies`). Les autres éditions ne font que surcharger.
// Les textes sont rangés par domaine dans `fr/`.
import { core } from './fr/core'
import { data } from './fr/data'
import { session } from './fr/session'

export const uranographia = {
  ...core,
  ...session,
  ...data
} satisfies Record<string, unknown>

export type Texts = typeof uranographia
