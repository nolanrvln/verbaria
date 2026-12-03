import { describe, expect, it } from 'vitest'
import type { CardRow, Exercise } from '../../src/db/types'
import type { WordId } from '../../src/content/types'
import { EX } from '../../src/features/srs/exercises'
import { planComets, planTheme } from '../../src/features/srs/focus'
import { isCapturedComet, isComet } from '../../src/features/srs/mastery'
import { newCard } from '../../src/features/srs/scheduler'

const at = (iso: string) => new Date(iso).getTime()
const NOW = at('2026-06-10T09:00:00')
const card = (wordId: WordId, exercise: Exercise, patch: Partial<CardRow> = {}): CardRow => ({
  ...newCard(wordId, exercise, 'es', at('2026-01-01T09:00:00')),
  ...patch
})
const prefs = { newPerDay: 6, maxReviews: 20, voice: null, speed: 1 }

describe('comètes (D12)', () => {
  it('entrée : au moins 6 ratés et stabilité sous 21 jours', () => {
    expect(isComet(card('es:a', 2, { lapses: 5, stability: 2 }))).toBe(false)
    expect(isComet(card('es:a', 2, { lapses: 6, stability: 2 }))).toBe(true)
    expect(isComet(card('es:a', 2, { lapses: 9, stability: 20.9 }))).toBe(true)
  })
  it('capture : dès 21 jours de stabilité', () => {
    const caught = card('es:a', 2, { lapses: 6, stability: 21 })
    expect(isComet(caught)).toBe(false)
    expect(isCapturedComet(caught)).toBe(true)
    expect(isCapturedComet(card('es:a', 2, { lapses: 2, stability: 40 }))).toBe(false)
  })
  it('la séance ne prend que les comètes, dues ou non, plafonnées par les réglages', () => {
    const cards = [
      card('es:a', 2, { lapses: 7, stability: 1, due: NOW + 9e9 }),
      card('es:b', 1, { lapses: 6, stability: 3, due: NOW - 1e6 }),
      card('es:c', 2, { lapses: 1, stability: 1, due: NOW - 1e9 }),
      card('es:d', 2, { lapses: 8, stability: 30, due: NOW - 1e9 })
    ]
    const plan = planComets(cards, prefs)
    expect(plan.fresh).toEqual([])
    expect(plan.reviews.map((c) => c.wordId)).toEqual(['es:b', 'es:a'])
    const many = Array.from({ length: 30 }, (_, i) =>
      card(`es:w${i}`, 2, { lapses: 6, stability: 1, due: NOW + i })
    )
    expect(planComets(many, prefs).reviews).toHaveLength(20)
  })
})

describe('séance par thème', () => {
  it('une carte par mot commencé (la plus urgente), puis les nouveaux du thème', () => {
    const cards = [
      card('es:a', EX.recognize, { due: NOW + 5e6 }),
      card('es:a', EX.write, { due: NOW + 1e6 }),
      card('es:z', EX.recognize, { due: NOW - 1e6 })
    ]
    const plan = planTheme({ cards, theme: ['es:a', 'es:b', 'es:c'], prefs, now: NOW })
    expect(plan.reviews.map((c) => [c.wordId, c.exercise])).toEqual([['es:a', EX.write]])
    expect(plan.fresh).toEqual(['es:b', 'es:c'])
  })
  it('respecte les mots nouveaux restants du jour', () => {
    const today = Array.from({ length: 5 }, (_, i) =>
      card(`es:t${i}`, EX.recognize, { createdAt: NOW - 1000 })
    )
    const plan = planTheme({ cards: today, theme: ['es:x', 'es:y'], prefs, now: NOW })
    expect(plan.fresh).toEqual(['es:x'])
  })
})
