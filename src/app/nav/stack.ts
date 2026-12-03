// Navigation : un onglet courant et une pile d'écrans poussés par-dessus.
// Fonctions pures ; l'adaptateur `router.svelte.ts` les relie à l'historique du navigateur.
import type { Lang } from '../../content/types'
import type { SessionMode } from '../../features/session/store'

export const TABS = ['night', 'sky', 'familiar', 'register'] as const
export type Tab = (typeof TABS)[number]

/** Écrans poussés (avec un bouton ‹, sans barre d'onglets). */
export type Pushed =
  | { screen: 'settings' }
  | { screen: 'session'; lang: Lang; mode: SessionMode }
  | { screen: 'placement'; lang: Lang }
  | { screen: 'demo' }

export interface NavState {
  tab: Tab
  pushed: readonly Pushed[]
}

/** Au démarrage (et après un rechargement) : toujours la Nuit, sans écran poussé. */
export const initialNav = (): NavState => ({ tab: 'night', pushed: [] })

export const push = (s: NavState, screen: Pushed): NavState => ({
  ...s,
  pushed: [...s.pushed, screen]
})

export const pop = (s: NavState): NavState => ({ ...s, pushed: s.pushed.slice(0, -1) })

/** Changer d'onglet ferme les écrans poussés. */
export const selectTab = (s: NavState, tab: Tab): NavState =>
  s.tab === tab && s.pushed.length === 0 ? s : { tab, pushed: [] }

/** Écran affiché : le dernier écran poussé, sinon l'onglet. */
export const top = (s: NavState): Pushed | null => s.pushed[s.pushed.length - 1] ?? null

/**
 * Retour (bouton d'Android) : écran poussé → onglet → Nuit → sortie (null).
 */
export function back(s: NavState): NavState | null {
  if (s.pushed.length > 0) return pop(s)
  if (s.tab !== 'night') return { tab: 'night', pushed: [] }
  return null
}

/**
 * Entrées d'historique au-dessus de la Nuit : une pour un onglet autre que la Nuit
 * (les onglets se remplacent entre eux), plus une par écran poussé.
 */
export const depth = (s: NavState): number => (s.tab === 'night' ? 0 : 1) + s.pushed.length
