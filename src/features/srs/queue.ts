// Composition de la séance : révisions dues (les plus en retard d'abord, plafonnées),
// puis les mots nouveaux du jour dans l'ordre du contenu (fréquence).
import type { CardRow, Prefs } from '../../db/types'
import type { WordId } from '../../content/types'
import { dayStart, nextDayStart } from './day'
import { EX } from './exercises'

export const PREF_LIMITS = {
  newPerDay: { min: 0, max: 20, default: 6 },
  maxReviews: { min: 20, max: 200, default: 150 }
} as const

export const DEFAULT_PREFS: Prefs = {
  newPerDay: PREF_LIMITS.newPerDay.default,
  maxReviews: PREF_LIMITS.maxReviews.default,
  voice: null,
  speed: 1
}

const clamp = (v: number, { min, max }: { min: number; max: number }) =>
  Math.min(max, Math.max(min, Math.round(v)))

/** Vitesse de lecture : de 0,5 à 1,5, par pas de 0,1. */
export const SPEED_LIMITS = { min: 0.5, max: 1.5, step: 0.1 } as const

export function clampPrefs(prefs: Prefs): Prefs {
  const speed = Math.round((Number(prefs.speed) || 1) * 10) / 10
  return {
    newPerDay: clamp(prefs.newPerDay, PREF_LIMITS.newPerDay),
    maxReviews: clamp(prefs.maxReviews, PREF_LIMITS.maxReviews),
    voice: prefs.voice || null,
    speed: Math.min(SPEED_LIMITS.max, Math.max(SPEED_LIMITS.min, speed))
  }
}

export interface QueueInput {
  /** Cartes de la langue. */
  cards: readonly CardRow[]
  /** Identifiants des mots dans l'ordre d'apprentissage, à partir du point de départ. */
  order: readonly WordId[]
  prefs: Prefs
  now: number
}

export interface Plan {
  reviews: CardRow[]
  /** Mots à introduire, dans l'ordre. */
  fresh: WordId[]
}

/** Mots nouveaux déjà introduits pendant la journée d'observation. */
export function introducedToday(cards: readonly CardRow[], now: number): number {
  const start = dayStart(now)
  return cards.filter((c) => c.exercise === EX.recognize && c.createdAt >= start).length
}

/**
 * Carte due : en révision (intervalle en jours), si elle échoit avant la fin de la journée
 * d'observation ; en apprentissage (étapes de quelques minutes), si son heure est passée.
 */
export function isDue(card: CardRow, now: number): boolean {
  return card.state === 2 ? card.due < nextDayStart(now) : card.due <= now
}

export function planSession({ cards, order, prefs, now }: QueueInput): Plan {
  const { newPerDay, maxReviews } = clampPrefs(prefs)
  const reviews = spread(
    cards
      .filter((c) => isDue(c, now))
      .sort((a, b) => a.due - b.due)
      .slice(0, maxReviews)
  )
  const slots = Math.max(0, newPerDay - introducedToday(cards, now))
  const started = new Set(cards.filter((c) => c.exercise === EX.recognize).map((c) => c.wordId))
  const fresh: WordId[] = []
  for (const id of order) {
    if (fresh.length >= slots) break
    if (!started.has(id)) fresh.push(id)
  }
  return { reviews, fresh }
}

/** Évite deux cartes du même mot à la suite, sans bouleverser l'ordre de retard. */
export function spread<T extends { wordId: WordId }>(items: readonly T[]): T[] {
  const out = [...items]
  for (let i = 1; i < out.length; i++) {
    if (out[i]?.wordId !== out[i - 1]?.wordId) continue
    const k = out.findIndex((x, n) => n > i && x.wordId !== out[i]?.wordId)
    if (k > 0) out.splice(i, 0, ...out.splice(k, 1))
  }
  return out
}

/** Position où remettre une carte ratée (étape courte) : 4 à 6 questions plus loin. */
export function requeuePosition(index: number, length: number, rng: () => number): number {
  return Math.min(length, index + 4 + Math.floor(rng() * 3))
}

/** Une carte due dans moins de 20 min revient pendant la séance. */
export const AGAIN_WITHIN_MS = 20 * 60e3

/** Durée estimée (min) : ~10 s par réponse, un mot nouveau ≈ fiche + 3 passages. */
export function estimateMinutes(reviews: number, fresh: number): number {
  if (reviews + fresh === 0) return 0
  return Math.max(1, Math.round(((reviews + fresh * 3) * 10) / 60))
}
