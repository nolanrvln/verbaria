import type { Texts } from './uranographia'

export type { Texts }

/**
 * Surcharges d'une édition : uniquement des clés existantes, avec le même type.
 * `satisfies TextOverrides` refuse toute clé inconnue.
 */
export type TextOverrides = { [K in keyof Texts]?: Texts[K] }
