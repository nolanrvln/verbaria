// Registre : statistiques de la langue active, sur des journées qui commencent à 4 h.
import type { LangContent } from '../../content/load'
import type { WordId } from '../../content/types'
import type { CardRow, Exercise, ReviewRow } from '../../db/types'
import { isPresumedKnown } from '../placement/rules'
import { dayKey, dayStart, nextDayStart } from '../srs/day'
import { EX, PROGRESSION } from '../srs/exercises'
import { isRetained } from '../srs/unlock'
import { cardsByWord } from './sky'

type Answer = Pick<ReviewRow, 'at' | 'verdict'>

/** Une bonne réponse : verdict « juste » (pas « presque »). */
const good = (r: Answer) => r.verdict === 'ok'

/** Clés des `n` dernières journées, de la plus ancienne à aujourd'hui. */
export function lastDays(now: number, n: number): string[] {
  const keys: string[] = []
  let t = now
  for (let i = 0; i < n; i++) {
    keys.unshift(dayKey(t))
    t = dayStart(t) - 12 * 3600_000
  }
  return keys
}

export interface DayCount {
  day: string
  answers: number
  good: number
}

/** Réponses et bonnes réponses de chacune des 30 dernières journées. */
export function daily(reviews: readonly Answer[], now: number, n = 30): DayCount[] {
  const rows = new Map(lastDays(now, n).map((day) => [day, { day, answers: 0, good: 0 }]))
  for (const r of reviews) {
    const row = rows.get(dayKey(r.at))
    if (!row) continue
    row.answers++
    if (good(r)) row.good++
  }
  return [...rows.values()]
}

export interface Summary {
  today: number
  /** Taux de bonnes réponses sur 30 jours (0 à 1), null sans réponse. */
  rate30: number | null
  total: number
  /** Révisions prévues sur les 7 prochaines journées, et demain seulement. */
  next7: number
  tomorrow: number
}

export function summary(
  reviews: readonly Answer[],
  cards: readonly CardRow[],
  now: number
): Summary {
  const days = daily(reviews, now)
  const answers = days.reduce((s, d) => s + d.answers, 0)
  const ok = days.reduce((s, d) => s + d.good, 0)
  const start = nextDayStart(now)
  const afterTomorrow = nextDayStart(start)
  let end = start
  for (let i = 0; i < 7; i++) end = nextDayStart(end)
  const due = (from: number, to: number) => cards.filter((c) => c.due >= from && c.due < to).length
  return {
    today: days[days.length - 1]?.answers ?? 0,
    rate30: answers ? ok / answers : null,
    total: reviews.length,
    next7: due(start, end),
    tomorrow: due(start, afterTomorrow)
  }
}

export interface Funnel {
  /** Mots dont l'exercice est retenu (D4), pour chacun des 6 exercices. */
  steps: { exercise: Exercise; words: number }[]
  /** Mots présumés connus (D11), comptés à part. */
  presumed: number
}

export function funnel(
  content: LangContent,
  cards: readonly CardRow[],
  presumedKnown: ReadonlySet<WordId>
): Funnel {
  const byWord = cardsByWord(cards.filter((c) => content.byId.has(c.wordId)))
  const steps = [...PROGRESSION, EX.conjugation].map((exercise) => ({
    exercise,
    words: [...byWord.values()].filter((own) =>
      isRetained(own.find((c) => c.exercise === exercise))
    ).length
  }))
  const presumed = content.words.filter((w) =>
    isPresumedKnown(w, presumedKnown, byWord.has(w.id))
  ).length
  return { steps, presumed }
}
