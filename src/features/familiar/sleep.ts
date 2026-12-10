// Sommeil : le familier dort quand sa dernière nuit d'observation date de 2 nuits ou plus.
// Il ne dort jamais avant la première réponse, et se réveille à la suivante sans rien perdre.
import { dayKey } from '../srs/day'
import { previousKey } from '../stats/nights'

/** `nights` : clés AAAA-MM-JJ triées (observedNights). */
export function isAsleep(nights: readonly string[], now: number): boolean {
  const last = nights[nights.length - 1]
  if (!last) return false
  return last < previousKey(dayKey(now))
}
