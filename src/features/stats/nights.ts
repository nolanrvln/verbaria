// Nuits d'observation : une journée (de 4 h à 4 h) avec au moins une réponse dans la
// langue. Définition unique, reprise par la série (en-tête), le sommeil du familier (J2c),
// l'éclipse et les jetons (V2).
import type { Lang, WordId } from '../../content/types'
import type { ReviewRow } from '../../db/types'
import { dayKey, dayStart } from '../srs/day'

/**
 * Clés AAAA-MM-JJ des nuits d'observation de la langue, sans doublon, dans l'ordre.
 * Seules comptent les réponses sur des mots du contenu (`known`, ex. `content.byId`) :
 * une nuit passée uniquement sur des mots retirés depuis ne compte pas (D15).
 */
export function observedNights(
  reviews: readonly Pick<ReviewRow, 'lang' | 'at' | 'wordId'>[],
  lang: Lang,
  known: { has(id: WordId): boolean }
): string[] {
  const keys = new Set<string>()
  for (const r of reviews) if (r.lang === lang && known.has(r.wordId)) keys.add(dayKey(r.at))
  return [...keys].sort()
}

/** Clé de la nuit d'observation précédente (12 h avant le début de celle-ci). */
export const previousKey = (key: string): string => {
  const [y, m, d] = key.split('-').map(Number)
  const start = dayStart(new Date(y ?? 0, (m ?? 1) - 1, d ?? 1, 12).getTime())
  return dayKey(start - 12 * 3600_000)
}

/**
 * Série : nuits d'observation d'affilée jusqu'à aujourd'hui. Une série dont la dernière
 * nuit est hier tient encore (la nuit d'aujourd'hui n'est pas finie).
 */
export function streak(nights: readonly string[], now: number): number {
  const set = new Set(nights)
  let key = dayKey(now)
  if (!set.has(key)) key = previousKey(key)
  let count = 0
  while (set.has(key)) {
    count++
    key = previousKey(key)
  }
  return count
}

/** Jours pour atteindre la pleine lune. */
export const FULL_MOON_DAYS = 7

/** Phase de la lune de la série : 0 (nouvelle) à 1 (pleine, à partir du 7ᵉ jour). */
export const moonPhase = (days: number): number => Math.min(days, FULL_MOON_DAYS) / FULL_MOON_DAYS
