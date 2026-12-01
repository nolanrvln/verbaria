// Catalogue central des textes d'interface (français uniquement), par édition.
import type { Edition } from '../db/types'
import { sidereus } from './sidereus'
import { toledo } from './toledo'
import type { TextOverrides, Texts } from './types'
import { uranographia } from './uranographia'

export type { Texts }

const OVERRIDES: Record<Edition, TextOverrides> = { uranographia: {}, toledo, sidereus }

const cache = new Map<Edition, Texts>()

/** Textes d'une édition : la base, puis les surcharges de l'édition. */
export function textsFor(edition: Edition = 'uranographia'): Texts {
  let texts = cache.get(edition)
  if (!texts) {
    texts = { ...uranographia, ...OVERRIDES[edition] }
    cache.set(edition, texts)
  }
  return texts
}

/** Textes de l'édition de base, pour les écrans communs à toutes les langues. */
export const t = textsFor('uranographia')
