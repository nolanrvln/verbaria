import { describe, expect, it } from 'vitest'
import { loadContent } from '../../src/content/load'
import type { Level, Word } from '../../src/content/types'
import {
  answerTest,
  bandsOf,
  isPresumedKnown,
  pickWord,
  placementOf,
  startRankOf,
  startTest,
  type TestState
} from '../../src/features/placement/rules'
import { learningOrder, prepareSession, savePlacement } from '../../src/features/session/store'
import { newCard } from '../../src/features/srs/scheduler'
import { freshDb } from './helpers'

const word = (rank: number, level: Level): Word => ({
  id: `es:w${rank}`,
  lang: 'es',
  level,
  theme: 't',
  type: 'n',
  rank,
  target: [`w${rank}`],
  native: [`m${rank}`],
  ex: '',
  exFr: ''
})
// A1 : rangs 0-4, A2 : 5-8
const WORDS = [0, 1, 2, 3, 4]
  .map((r) => word(r, 'A1'))
  .concat([5, 6, 7, 8].map((r) => word(r, 'A2')))
const rng = () => 0.3

/** Joue le test : `results` donne la réussite de chaque réponse, dans l'ordre. */
function play(results: boolean[]): TestState {
  const bands = bandsOf(WORDS)
  let state = startTest()
  for (const ok of results) {
    const w = pickWord(bands, state, rng)
    if (!w) break
    state = answerTest(bands, state, w, ok)
  }
  return state
}

describe('test de niveau', () => {
  it('deux tranches par niveau, du plus courant au moins courant', () => {
    const bands = bandsOf(WORDS)
    expect(bands.map((b) => [b.level, b.start, b.words.length])).toEqual([
      ['A1', 0, 3],
      ['A1', 3, 2],
      ['A2', 5, 2],
      ['A2', 7, 2]
    ])
  })
  it('pose des mots de la tranche courante, sans répétition', () => {
    const bands = bandsOf(WORDS)
    const s = answerTest(bands, startTest(), WORDS[0] as Word, true)
    const next = pickWord(bands, s, () => 0)
    expect(next?.id).not.toBe('es:w0')
    expect(next?.rank).toBeLessThan(3)
  })
  it('s’arrête à la première tranche ratée', () => {
    const s = play([true, true, true, false, true, true])
    expect(s.failed).toBe(1)
    expect(pickWord(bandsOf(WORDS), s, rng)).toBeNull()
  })
  it('point de départ : premier mot de la tranche ratée', () => {
    const bands = bandsOf(WORDS)
    const s = play([true, true, true, true, false])
    expect(placementOf(bands, s.failed ?? -1, WORDS.length, 1)).toEqual({
      level: 'A2',
      testedAt: 1,
      startRank: 5,
      source: 'test'
    })
  })
  it('tout réussi : départ après le dernier mot', () => {
    const bands = bandsOf(WORDS)
    const s = play(Array.from({ length: 8 }, () => true))
    expect(s.failed).toBe(4)
    expect(placementOf(bands, 4, WORDS.length, 1)).toMatchObject({ level: 'A2', startRank: 9 })
  })
})

describe('présumés connus (D11)', () => {
  it('avant le point de départ et sans carte', () => {
    expect(isPresumedKnown({ rank: 3 }, 5, false)).toBe(true)
    expect(isPresumedKnown({ rank: 3 }, 5, true)).toBe(false)
    expect(isPresumedKnown({ rank: 5 }, 5, false)).toBe(false)
  })
  it('rang de départ des profils d’avant v3 : premier mot du niveau', () => {
    expect(startRankOf({ level: 'A2', testedAt: 0, startRank: null, source: 'test' }, WORDS)).toBe(
      5
    )
    expect(startRankOf({ level: 'A2', testedAt: 0, startRank: 7, source: 'test' }, WORDS)).toBe(7)
    expect(startRankOf(null, WORDS)).toBe(0)
  })

  it('jamais proposés comme nouveaux ; refaire le test ne supprime aucune carte', async () => {
    const content = await loadContent('es')
    const db = freshDb()
    const now = new Date('2026-06-10T09:00:00').getTime()
    const a2 = content.words.find((w) => w.level === 'A2') as Word
    const first = content.words[0] as Word
    await db.cards.put(newCard(first.id, 1, 'es', now - 9e8))
    let profile = await savePlacement(db, 'es', {
      level: 'A2',
      testedAt: now,
      startRank: a2.rank,
      source: 'test'
    })
    const order = learningOrder(content, profile)
    expect(order[0]?.id).toBe(a2.id)
    const { items } = await prepareSession(db, content, profile, now)
    for (const item of items.filter((i) => i.isNew))
      expect(item.word.rank).toBeGreaterThanOrEqual(a2.rank)

    // Nouveau test, plus bas : la carte reste, les mots avant A2 redeviennent nouveaux
    profile = await savePlacement(db, 'es', {
      level: 'A1',
      testedAt: now,
      startRank: 0,
      source: 'test'
    })
    expect(await db.cards.count()).toBe(1)
    expect(profile.prefs.newPerDay).toBeGreaterThan(0)
    expect(learningOrder(content, profile)[0]?.id).toBe(first.id)
  })
})
