// Test de niveau (règles du prototype, Placement.svelte) et mots « présumés connus » (D11).
// Deux tranches par niveau, des mots les plus courants aux moins courants. Deux bonnes
// réponses font passer une tranche ; la première erreur arrête le test. Le point de départ
// est le premier mot de la tranche ratée.
import type { Placement } from '../../db/types'
import type { Level, Word, WordId } from '../../content/types'
import { LEVELS } from '../../content/types'

/** Bonnes réponses qui valident une tranche. */
export const PER_BAND = 2

export interface Band {
  level: Level
  /** Rang du premier mot de la tranche. */
  start: number
  words: readonly Word[]
}

/** Deux tranches par niveau présent (la première prend le mot du milieu si impair). */
export function bandsOf(words: readonly Word[]): Band[] {
  const bands: Band[] = []
  for (const level of LEVELS) {
    const list = words.filter((w) => w.level === level).sort((a, b) => a.rank - b.rank)
    if (list.length === 0) continue
    const half = Math.ceil(list.length / 2)
    for (const part of [list.slice(0, half), list.slice(half)]) {
      const first = part[0]
      if (first) bands.push({ level, start: first.rank, words: part })
    }
  }
  return bands
}

export interface TestState {
  band: number
  /** Bonnes réponses dans la tranche courante. */
  correct: number
  /** Mots déjà posés (pas deux fois le même). */
  asked: readonly string[]
  /** Tranche ratée (ou bands.length si tout est réussi) ; null tant que le test continue. */
  failed: number | null
}

export const startTest = (): TestState => ({ band: 0, correct: 0, asked: [], failed: null })

/** Mot à poser dans la tranche courante (tirage sans répétition, avec remise si épuisée). */
export function pickWord(bands: readonly Band[], state: TestState, rng: () => number): Word | null {
  const band = bands[state.band]
  if (!band || state.failed !== null) return null
  const fresh = band.words.filter((w) => !state.asked.includes(w.id))
  const pool = fresh.length > 0 ? fresh : band.words
  return pool[Math.floor(rng() * pool.length)] ?? null
}

/** État après une réponse. */
export function answerTest(
  bands: readonly Band[],
  state: TestState,
  word: Word,
  ok: boolean
): TestState {
  const asked = [...state.asked, word.id]
  if (!ok) return { ...state, asked, failed: state.band }
  if (state.correct + 1 < PER_BAND) return { ...state, asked, correct: state.correct + 1 }
  const band = state.band + 1
  return { band, correct: 0, asked, failed: band >= bands.length ? bands.length : null }
}

/** Mots placés avant le rang de départ et sans carte : la liste figée des présumés connus. */
const presumedBefore = (
  words: readonly Word[],
  startRank: number,
  carded: ReadonlySet<WordId>
): WordId[] => words.filter((w) => w.rank < startRank && !carded.has(w.id)).map((w) => w.id)

/** Placement issu du test : point de départ = premier mot de la tranche ratée. */
export function placementOf(
  bands: readonly Band[],
  failed: number,
  words: readonly Word[],
  carded: ReadonlySet<WordId>,
  now: number
): Placement {
  const band = bands[failed]
  const last = bands[bands.length - 1]
  // Tout réussi : départ après le dernier mot
  const start = band ? band.start : words.length
  return {
    level: band?.level ?? last?.level ?? 'A1',
    testedAt: now,
    startRank: null,
    startWordId: band?.words[0]?.id ?? null,
    presumedKnown: presumedBefore(words, start, carded),
    source: 'test'
  }
}

/**
 * Conversion d'un placement d'avant v5 (rang) en liste figée, avec l'ordre actuel du
 * contenu, qui n'a pas changé depuis le test. startRank null : premier mot du niveau.
 */
export function convertPlacement(
  placement: Placement,
  words: readonly Word[],
  carded: ReadonlySet<WordId>
): Placement {
  const start = placement.startRank ?? words.find((w) => w.level === placement.level)?.rank ?? 0
  return {
    ...placement,
    startRank: null,
    startWordId: words.find((w) => w.rank === start)?.id ?? null,
    presumedKnown: presumedBefore(words, start, carded)
  }
}

/** Présumés connus du placement, prêts à interroger. */
export const presumedSet = (placement: Placement | null): ReadonlySet<WordId> =>
  new Set(placement?.presumedKnown ?? [])

/**
 * Mot « présumé connu » (D11) : dans la liste figée au moment du test et sans aucune carte.
 * Il n'est jamais proposé comme nouveau et ne crée aucune carte.
 */
export const isPresumedKnown = (
  word: Pick<Word, 'id'>,
  presumed: ReadonlySet<WordId>,
  hasCards: boolean
): boolean => presumed.has(word.id) && !hasCards
