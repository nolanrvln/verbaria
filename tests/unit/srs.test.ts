import { describe, expect, it } from 'vitest'
import type { CardRow, Exercise } from '../../src/db/types'
import type { WordId } from '../../src/content/types'
import { dayKey, dayStart, nextDayStart } from '../../src/features/srs/day'
import { EX } from '../../src/features/srs/exercises'
import { RATING, rate, timing } from '../../src/features/srs/rating'
import { newCard, review } from '../../src/features/srs/scheduler'
import { exercisesToUnlock } from '../../src/features/srs/unlock'
import { isComet, isWrittenUnaided, magnitude } from '../../src/features/srs/mastery'
import {
  clampPrefs,
  estimateMinutes,
  isDue,
  planSession,
  requeuePosition,
  spread
} from '../../src/features/srs/queue'

const at = (iso: string) => new Date(iso).getTime()
const card = (wordId: WordId, exercise: Exercise, patch: Partial<CardRow> = {}): CardRow => ({
  ...newCard(wordId, exercise, 'es', at('2026-01-01T09:00:00')),
  ...patch
})

describe('journée d’observation (4 h, Paris)', () => {
  it('commence à 4 h', () => {
    expect(dayStart(at('2026-03-10T03:59:00'))).toBe(at('2026-03-09T04:00:00'))
    expect(dayStart(at('2026-03-10T04:00:00'))).toBe(at('2026-03-10T04:00:00'))
    expect(dayKey(at('2026-03-10T01:00:00'))).toBe('2026-03-09')
  })
  it('reste à 4 h les jours de changement d’heure', () => {
    // Passage à l'heure d'été le 29 mars 2026, à l'heure d'hiver le 25 octobre 2026
    expect(new Date(dayStart(at('2026-03-29T12:00:00'))).getHours()).toBe(4)
    expect(new Date(dayStart(at('2026-10-25T12:00:00'))).getHours()).toBe(4)
    expect(nextDayStart(at('2026-03-28T12:00:00'))).toBe(at('2026-03-29T04:00:00'))
    expect(nextDayStart(at('2026-03-29T12:00:00')) - at('2026-03-29T04:00:00')).toBe(24 * 3600e3)
    expect(nextDayStart(at('2026-10-25T03:00:00')) - at('2026-10-24T04:00:00')).toBe(25 * 3600e3)
  })
})

describe('note FSRS (R3)', () => {
  const typed = (durationMs: number, len = 10) =>
    rate({ verdict: 'ok', hint: 0, durationMs, kind: 'typed', expectedLength: len })
  it('faux → À revoir, presque → Difficile', () => {
    expect(
      rate({ verdict: 'wrong', hint: 0, durationMs: 1, kind: 'typed', expectedLength: 3 })
    ).toBe(RATING.again)
    for (const verdict of ['accent', 'article'] as const) {
      expect(rate({ verdict, hint: 0, durationMs: 1, kind: 'typed', expectedLength: 3 })).toBe(
        RATING.hard
      )
    }
    expect(rate({ verdict: 'ok', hint: 1, durationMs: 1, kind: 'typed', expectedLength: 3 })).toBe(
      RATING.hard
    )
  })
  it('le temps fait passer Bien à Facile, jamais une bonne réponse en échec', () => {
    expect(typed(5000)).toBe(RATING.easy)
    expect(typed(10000)).toBe(RATING.good)
    expect(typed(60_000)).toBe(RATING.hard)
    for (const ms of [0, 1e3, 1e4, 1e5, 1e7]) expect(typed(ms)).toBeGreaterThan(RATING.again)
  })
  it('le seuil est proportionnel à la longueur', () => {
    expect(timing('typed', 10)).toEqual({ fastMs: 6000, slowMs: 20000 })
    expect(timing('typed', 20).fastMs).toBe(10000)
    expect(typed(7000, 20)).toBe(RATING.easy)
    expect(typed(7000, 5)).toBe(RATING.good)
    expect(timing('choice', 30)).toEqual({ fastMs: 3000, slowMs: 10000 })
  })
})

describe('planificateur', () => {
  it('une bonne réponse repousse la carte, un échec compte un oubli', () => {
    const now = at('2026-01-01T09:00:00')
    const c = card('es:hola', EX.recognize)
    const good = review(c, RATING.good, now)
    expect(good.reps).toBe(1)
    expect(good.due).toBeGreaterThan(now)
    let r = review(c, RATING.easy, now)
    r = review(r, RATING.again, r.due)
    expect(r.lapses).toBe(1)
  })
})

describe('déblocage (D4, R5)', () => {
  const all = { exists: () => true, available: (e: Exercise) => e <= EX.write }
  it('Écrire s’ouvre quand Reconnaître est retenu', () => {
    expect(exercisesToUnlock([card('es:a', 1, { stability: 3.9 })], all)).toEqual([])
    expect(exercisesToUnlock([card('es:a', 1, { stability: 4 })], all)).toEqual([EX.write])
    expect(exercisesToUnlock([card('es:a', 1, { stability: 9 }), card('es:a', 2)], all)).toEqual([])
  })
  it('un exercice indisponible arrête la chaîne ; un exercice absent est franchi', () => {
    const cards = [card('es:a', 1, { stability: 9 }), card('es:a', 2, { stability: 9 })]
    expect(exercisesToUnlock(cards, all)).toEqual([])
    const noCloze = { exists: (e: Exercise) => e !== EX.cloze, available: () => true }
    expect(exercisesToUnlock(cards, noCloze)).toEqual([EX.dictation, EX.conjugation])
  })
  it('rien sans carte Reconnaître', () => {
    expect(exercisesToUnlock([], all)).toEqual([])
  })
})

describe('magnitude, comètes, mots écrits sans aide', () => {
  const exists = () => true
  it('7 jamais vu, une de moins par exercice retenu', () => {
    expect(magnitude([], exists)).toBe(7)
    expect(magnitude([card('es:a', 1)], exists)).toBe(7)
    expect(magnitude([card('es:a', 1, { stability: 4 })], exists)).toBe(6)
    expect(
      magnitude([card('es:a', 1, { stability: 5 }), card('es:a', 2, { stability: 4 })], exists)
    ).toBe(5)
  })
  it('un exercice inexistant compte comme franchi', () => {
    const noCloze = (e: Exercise) => e !== EX.cloze
    expect(
      magnitude([card('es:a', 1, { stability: 5 }), card('es:a', 2, { stability: 4 })], noCloze)
    ).toBe(4)
  })
  it('1 quand toutes les cartes hors conjugaison ont 21 jours', () => {
    const steps = [1, 2, 3, 4, 5] as const
    const cards = steps.map((e) => card('es:a', e, { stability: 21 }))
    expect(magnitude(cards, exists)).toBe(1)
    expect(magnitude([...cards, card('es:a', 6, { stability: 1 })], exists)).toBe(1)
    expect(magnitude(cards.slice(0, 4), exists)).toBe(3)
    expect(magnitude(cards.slice(0, 2), (e) => e <= 2)).toBe(1)
  })
  it('comète à 6 échecs ; écrit sans aide quand Écrire est retenu', () => {
    expect(isComet(card('es:a', 1, { lapses: 5 }))).toBe(false)
    expect(isComet(card('es:a', 1, { lapses: 6, stability: 3 }))).toBe(true)
    expect(isWrittenUnaided([card('es:a', 1, { stability: 30 })])).toBe(false)
    expect(isWrittenUnaided([card('es:a', 2, { stability: 4 })])).toBe(true)
  })
})

describe('file de séance', () => {
  const now = at('2026-03-10T20:00:00')
  const prefs = { newPerDay: 6, maxReviews: 150, voice: null, speed: 1 }
  const order = Array.from({ length: 30 }, (_, i) => `es:w${i}` as WordId)

  it('révisions dues, les plus en retard d’abord', () => {
    const cards = [
      card('es:w1', 1, { due: now - 10 }),
      card('es:w2', 1, { due: now - 1000 }),
      card('es:w3', 1, { due: now + 1 })
    ]
    const plan = planSession({ cards, order, prefs, now })
    expect(plan.reviews.map((c) => c.wordId)).toEqual(['es:w2', 'es:w1'])
  })
  it('due : à la journée pour une révision, à la minute en apprentissage', () => {
    const later = now + 3 * 3600e3 // 23 h, avant la fin de la journée (4 h)
    expect(isDue(card('es:a', 1, { state: 2, due: later }), now)).toBe(true)
    expect(isDue(card('es:a', 1, { state: 2, due: at('2026-03-11T04:00:00') }), now)).toBe(false)
    expect(isDue(card('es:a', 1, { state: 1, due: now + 60_000 }), now)).toBe(false)
    expect(isDue(card('es:a', 1, { state: 3, due: now }), now)).toBe(true)
  })
  it('plafond de révisions et bornes des réglages', () => {
    const cards = order.map((id, i) => card(id, 1, { due: now - i }))
    expect(
      planSession({ cards, order, prefs: { ...prefs, newPerDay: 0, maxReviews: 20 }, now }).reviews
    ).toHaveLength(20)
    expect(clampPrefs({ newPerDay: 50, maxReviews: 5, voice: '', speed: 3 })).toEqual({
      newPerDay: 20,
      maxReviews: 20,
      voice: null,
      speed: 1.5
    })
  })
  it('mots nouveaux dans l’ordre, quota du jour décompté à partir de 4 h', () => {
    expect(planSession({ cards: [], order, prefs, now }).fresh).toEqual(order.slice(0, 6))
    const today = [card('es:w0', 1, { createdAt: at('2026-03-10T05:00:00'), due: now + 1e9 })]
    expect(planSession({ cards: today, order, prefs, now }).fresh).toEqual(order.slice(1, 6))
    // Créée à 3 h : c'était la veille
    const night = [card('es:w0', 1, { createdAt: at('2026-03-10T03:00:00'), due: now + 1e9 })]
    expect(planSession({ cards: night, order, prefs, now }).fresh).toEqual(order.slice(1, 7))
  })
  it('jamais deux cartes du même mot à la suite', () => {
    const items = ['a', 'a', 'b', 'c'].map((w) => ({ wordId: `es:${w}` as WordId }))
    expect(spread(items).map((x) => x.wordId)).toEqual(['es:a', 'es:b', 'es:a', 'es:c'])
  })
  it('remise en file et durée estimée', () => {
    expect(requeuePosition(2, 100, () => 0)).toBe(6)
    expect(requeuePosition(2, 100, () => 0.99)).toBe(8)
    expect(requeuePosition(2, 5, () => 0)).toBe(5)
    expect(estimateMinutes(0, 0)).toBe(0)
    expect(estimateMinutes(30, 6)).toBe(8)
  })
})
