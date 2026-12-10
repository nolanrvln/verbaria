import { describe, expect, it } from 'vitest'
import { indexContent } from '../../src/content/load'
import type { Word, WordId } from '../../src/content/types'
import type { CardRow, Exercise, Verdict } from '../../src/db/types'
import { daily, funnel, lastDays, summary } from '../../src/features/stats/register'

const at = (iso: string) => new Date(iso).getTime()
const now = at('2026-03-10T20:00:00')

const answer = (iso: string, verdict: Verdict = 'ok') => ({ at: at(iso), verdict })

const word = (target: string, rank: number): Word => ({
  id: `es:${target}`,
  lang: 'es',
  level: 'A1',
  theme: 'casa',
  type: 'n',
  rank,
  target: [target],
  native: [target],
  ex: '',
  exFr: ''
})

const card = (wordId: WordId, exercise: Exercise, patch: Partial<CardRow> = {}): CardRow => ({
  wordId,
  exercise,
  lang: 'es',
  due: 0,
  stability: 1,
  difficulty: 5,
  scheduledDays: 1,
  learningSteps: 0,
  reps: 1,
  lapses: 0,
  state: 2,
  lastReview: 0,
  createdAt: 0,
  ...patch
})

describe('Registre', () => {
  it('30 journées de 4 h à 4 h, de la plus ancienne à aujourd’hui', () => {
    const days = lastDays(now, 30)
    expect(days).toHaveLength(30)
    expect(days[0]).toBe('2026-02-09')
    expect(days[29]).toBe('2026-03-10')
    expect(lastDays(at('2026-03-11T03:00:00'), 1)).toEqual(['2026-03-10'])
  })

  it('réponses par jour, frontière à 4 h, hors fenêtre ignorées', () => {
    const rows = daily(
      [
        answer('2026-03-10T21:00:00'),
        answer('2026-03-10T03:59:00', 'wrong'), // nuit du 9
        answer('2026-03-09T22:00:00', 'accent'),
        answer('2026-01-01T20:00:00')
      ],
      now
    )
    expect(rows.at(-1)).toEqual({ day: '2026-03-10', answers: 1, good: 1 })
    expect(rows.at(-2)).toEqual({ day: '2026-03-09', answers: 2, good: 0 })
    expect(rows.reduce((s, r) => s + r.answers, 0)).toBe(3)
  })

  it('résumé : aujourd’hui, taux sur 30 jours, total, révisions sur 7 jours dont demain', () => {
    const reviews = [
      answer('2026-03-10T21:00:00'),
      answer('2026-03-10T21:01:00', 'close'),
      answer('2026-03-05T21:00:00'),
      answer('2026-03-04T21:00:00'),
      answer('2025-12-01T21:00:00', 'wrong')
    ]
    const cards = [
      card('es:a', 1, { due: at('2026-03-10T23:00:00') }), // ce soir
      card('es:b', 1, { due: at('2026-03-11T05:00:00') }), // demain
      card('es:c', 1, { due: at('2026-03-12T03:00:00') }), // encore demain (avant 4 h)
      card('es:d', 1, { due: at('2026-03-17T20:00:00') }), // 7ᵉ journée
      card('es:e', 1, { due: at('2026-03-18T05:00:00') }) // au-delà
    ]
    expect(summary(reviews, cards, now)).toEqual({
      today: 2,
      rate30: 0.75,
      total: 5,
      next7: 3,
      tomorrow: 2
    })
    expect(summary([], [], now).rate30).toBeNull()
  })

  it('entonnoir : exercice retenu par mot, présumés connus à part', () => {
    const content = indexContent('es', [word('uno', 0), word('dos', 1), word('tres', 2)])
    const cards = [
      card('es:dos', 1, { stability: 10 }),
      card('es:dos', 2, { stability: 4 }),
      card('es:tres', 1, { stability: 5 }),
      card('es:tres', 2, { stability: 3 }),
      card('es:otro', 1, { stability: 50 })
    ]
    const out = funnel(content, cards, new Set(['es:uno', 'es:dos']))
    expect(out.steps.map((s) => s.words)).toEqual([2, 1, 0, 0, 0, 0])
    expect(out.steps.map((s) => s.exercise)).toEqual([1, 2, 3, 4, 5, 6])
    expect(out.presumed).toBe(1)
  })
})
