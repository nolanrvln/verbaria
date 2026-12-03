// Séances ciblées : les comètes (D12) et un thème (fonction seule, l'interface viendra
// avec la carte en J2d). Fonctions pures, comme planSession.
import type { CardRow, Prefs } from '../../db/types'
import type { WordId } from '../../content/types'
import { EX } from './exercises'
import { isComet } from './mastery'
import { clampPrefs, introducedToday, spread, type Plan } from './queue'

/** Comètes de la langue, dues ou non, les plus en retard d'abord, dans la limite des réglages. */
export function planComets(cards: readonly CardRow[], prefs: Prefs): Plan {
  const { maxReviews } = clampPrefs(prefs)
  const reviews = cards
    .filter(isComet)
    .sort((a, b) => a.due - b.due)
    .slice(0, maxReviews)
  return { reviews: spread(reviews), fresh: [] }
}

export interface ThemeInput {
  cards: readonly CardRow[]
  /** Mots du thème dans l'ordre d'apprentissage, présumés connus exclus. */
  theme: readonly WordId[]
  prefs: Prefs
  now: number
}

/**
 * Séance d'un thème (règle du prototype, bornée par les réglages) : pour chaque mot commencé,
 * sa carte la plus urgente, dues ou non ; puis les mots du thème pas encore commencés, dans
 * la limite des mots nouveaux restants pour la journée.
 */
export function planTheme({ cards, theme, prefs, now }: ThemeInput): Plan {
  const { newPerDay, maxReviews } = clampPrefs(prefs)
  const inTheme = new Set(theme)
  const best = new Map<WordId, CardRow>()
  for (const c of cards) {
    if (!inTheme.has(c.wordId)) continue
    const current = best.get(c.wordId)
    if (!current || c.due < current.due) best.set(c.wordId, c)
  }
  const reviews = [...best.values()].sort((a, b) => a.due - b.due).slice(0, maxReviews)
  const started = new Set(cards.filter((c) => c.exercise === EX.recognize).map((c) => c.wordId))
  const slots = Math.max(0, newPerDay - introducedToday(cards, now))
  const fresh = theme.filter((id) => !started.has(id)).slice(0, slots)
  return { reviews, fresh }
}
