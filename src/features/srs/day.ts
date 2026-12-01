// Journée d'observation : elle commence à 4 h, heure locale (réviser à 1 h compte pour la veille).
// On construit l'heure avec le calendrier local, jamais en ajoutant des millisecondes :
// les jours de changement d'heure durent 23 h ou 25 h.

export const DAY_START_HOUR = 4

/** Début (ms) de la journée d'observation qui contient `now`. */
export function dayStart(now: number): number {
  const d = new Date(now)
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate(), DAY_START_HOUR)
  if (today.getTime() <= now) return today.getTime()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, DAY_START_HOUR).getTime()
}

/** Début de la journée d'observation suivante. */
export function nextDayStart(now: number): number {
  const d = new Date(dayStart(now))
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, DAY_START_HOUR).getTime()
}

/** Clé AAAA-MM-JJ de la journée d'observation. */
export function dayKey(now: number): string {
  const d = new Date(dayStart(now))
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
