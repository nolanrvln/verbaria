import { describe, expect, it } from 'vitest'
import { loadContent } from '../../src/content/load'
import type { Level, Word, WordId } from '../../src/content/types'
import type { Placement } from '../../src/db/types'
import {
  answerTest,
  bandsOf,
  isPresumedKnown,
  pickWord,
  placementOf,
  convertPlacement,
  presumedSet,
  startTest,
  type TestState
} from '../../src/features/placement/rules'
import { convertPlacements } from '../../src/features/placement/convert'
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
  it('point de départ : premier mot de la tranche ratée ; présumés connus figés', () => {
    const bands = bandsOf(WORDS)
    const s = play([true, true, true, true, false])
    expect(placementOf(bands, s.failed ?? -1, WORDS, new Set(['es:w1']), 1)).toEqual({
      level: 'A2',
      testedAt: 1,
      startRank: null,
      startWordId: 'es:w5',
      presumedKnown: ['es:w0', 'es:w2', 'es:w3', 'es:w4'],
      source: 'test'
    })
  })
  it('tout réussi : tous les mots sans carte sont présumés connus', () => {
    const bands = bandsOf(WORDS)
    const s = play(Array.from({ length: 8 }, () => true))
    expect(s.failed).toBe(4)
    const placement = placementOf(bands, 4, WORDS, new Set(), 1)
    expect(placement).toMatchObject({ level: 'A2', startWordId: null })
    expect(placement.presumedKnown).toHaveLength(WORDS.length)
  })
})

const legacy = (startRank: number | null, level: Level = 'A2'): Placement => ({
  level,
  testedAt: 0,
  startRank,
  startWordId: null,
  presumedKnown: null,
  source: 'test'
})

describe('présumés connus (D11, D15)', () => {
  it('dans la liste figée et sans carte', () => {
    const presumed: ReadonlySet<WordId> = new Set(['es:w3'])
    expect(isPresumedKnown({ id: 'es:w3' }, presumed, false)).toBe(true)
    expect(isPresumedKnown({ id: 'es:w3' }, presumed, true)).toBe(false)
    expect(isPresumedKnown({ id: 'es:w5' }, presumed, false)).toBe(false)
    expect(presumedSet(null).size).toBe(0)
  })

  it('conversion exacte depuis le rang ; null : premier mot du niveau (profils d’avant v3)', () => {
    expect(convertPlacement(legacy(7), WORDS, new Set(['es:w2']))).toEqual({
      ...legacy(null),
      startWordId: 'es:w7',
      presumedKnown: ['es:w0', 'es:w1', 'es:w3', 'es:w4', 'es:w5', 'es:w6']
    })
    expect(convertPlacement(legacy(null), WORDS, new Set())).toMatchObject({
      startRank: null,
      startWordId: 'es:w5',
      presumedKnown: ['es:w0', 'es:w1', 'es:w2', 'es:w3', 'es:w4']
    })
    expect(convertPlacement(legacy(0, 'A1'), WORDS, new Set()).presumedKnown).toEqual([])
  })

  it('réordonner les lignes du contenu ne change pas les présumés connus', async () => {
    const content = await loadContent('es')
    const a2 = content.words.find((w) => w.level === 'A2') as Word
    const db = freshDb()
    const profile = await savePlacement(
      db,
      'es',
      convertPlacement(legacy(a2.rank), content.words, new Set())
    )
    const before = learningOrder(content, profile).map((w) => w.id)
    // Même contenu, lignes d'A1 inversées et rangs recalculés
    const reordered = [
      ...content.words.filter((w) => w.level === 'A1').reverse(),
      ...content.words.filter((w) => w.level !== 'A1')
    ].map((w, rank) => ({ ...w, rank }))
    const shuffled = { ...content, words: reordered }
    const presumed = presumedSet(profile.placement)
    expect(
      reordered
        .filter((w) => presumed.has(w.id))
        .map((w) => w.id)
        .sort()
    ).toEqual([...(profile.placement?.presumedKnown ?? [])].sort())
    expect(learningOrder(shuffled, profile).map((w) => w.id)).toEqual(before)
  })

  it('conversion au démarrage : idempotente, sans les mots qui ont une carte', async () => {
    const content = await loadContent('es')
    const db = freshDb()
    const first = content.words[0] as Word
    await db.cards.put(newCard(first.id, 1, 'es', 0))
    await db.profiles.put({
      lang: 'es',
      edition: 'toledo',
      placement: legacy(10, 'A1'),
      prefs: { newPerDay: 6, maxReviews: 150, voice: null, speed: 1 }
    })
    await convertPlacements(db)
    const once = (await db.profiles.get('es'))?.placement
    expect(once?.presumedKnown).toEqual(content.words.slice(1, 10).map((w) => w.id))
    expect(once).toMatchObject({ startRank: null, startWordId: content.words[10]?.id })
    await convertPlacements(db)
    expect((await db.profiles.get('es'))?.placement).toEqual(once)
  })

  it('jamais proposés comme nouveaux ; refaire le test ne supprime aucune carte', async () => {
    const content = await loadContent('es')
    const db = freshDb()
    const now = new Date('2026-06-10T09:00:00').getTime()
    const a2 = content.words.find((w) => w.level === 'A2') as Word
    const first = content.words[0] as Word
    await db.cards.put(newCard(first.id, 1, 'es', now - 9e8))
    const carded = new Set([first.id])
    let profile = await savePlacement(
      db,
      'es',
      convertPlacement(legacy(a2.rank), content.words, carded)
    )
    const order = learningOrder(content, profile)
    // Le mot d'A1 qui a une carte reste dans l'ordre (déjà commencé), puis le premier mot d'A2
    expect(order.map((w) => w.id).slice(0, 2)).toEqual([first.id, a2.id])
    const { items } = await prepareSession(db, content, profile, now)
    for (const item of items.filter((i) => i.isNew))
      expect(item.word.rank).toBeGreaterThanOrEqual(a2.rank)

    // Nouveau test, plus bas : la carte reste, les mots avant A2 redeviennent nouveaux
    profile = await savePlacement(db, 'es', { ...legacy(null, 'A1'), presumedKnown: [] })
    expect(await db.cards.count()).toBe(1)
    expect(profile.prefs.newPerDay).toBeGreaterThan(0)
    expect(learningOrder(content, profile)[0]?.id).toBe(first.id)
  })
})
