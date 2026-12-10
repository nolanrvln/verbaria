// Simule un élève pendant N jours avec le vrai déroulé (SessionRun, base fake-indexeddb).
// Même modèle que scripts/simulate.mjs du prototype : réussite 85 % + stabilité/200 (98 % au
// plus), 4 à 12 s par réponse, une réponse toutes les 15 s, séance chaque jour à 9 h.
import 'fake-indexeddb/auto'
import { VerbariaDb } from '../src/db/db'
import { loadContent } from '../src/content/load'
import type { WordId } from '../src/content/types'
import { EX } from '../src/features/srs/exercises'
import { isRetained } from '../src/features/srs/unlock'
import { isComet, magnitude } from '../src/features/srs/mastery'
import { wordExercises } from '../src/features/exercises/catalog'
import { SessionRun } from '../src/features/session/run.svelte'
import { prepareSession, recordAnswer, startAsBeginner } from '../src/features/session/store'
import type { RecognizeQuestion } from '../src/features/exercises/recognize/rules'
import { answerLight } from '../src/features/familiar/light'
import { awaken, finishSession, loadFamiliar } from '../src/features/familiar/store'

export interface DayRow {
  day: number
  answers: number
  reviews: number
  fresh: number
  seen: number
  retained: number
  written: number
  /** Mots en magnitude 1 (toutes les cartes hors conjugaison à 21 jours). */
  mag1: number
  /** Définition du prototype : Dictée à au moins 21 jours de stabilité. */
  dictation21: number
  comets: number
  cards: number
  /** Cartes par exercice (1 à 6). */
  byExercise: number[]
  /** Lumière du familier (lynx) et stade en fin de journée. */
  light: number
  stage: number
}

/** Tirage reproductible (mulberry32). */
export function seeded(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export async function simulate(days = 90, success = 0.85, seed = 1): Promise<DayRow[]> {
  const rng = seeded(seed)
  Math.random = rng // fuzz de ts-fsrs et mélanges : reproductibles aussi
  const db = new VerbariaDb(`sim-${seed}-${Date.now()}`)
  await db.open()
  const content = await loadContent('es')
  const day0 = new Date('2026-01-01T09:00:00')
  let t = day0.getTime()
  const profile = await startAsBeginner(db, 'es', t)
  await awaken(db, 'es', 'Cachorro', 0, t)
  const rows: DayRow[] = []

  for (let day = 1; day <= days; day++) {
    const prepared = await prepareSession(db, content, profile, t)
    const startedAt = t
    const run = new SessionRun(prepared.items, {
      content,
      rng,
      clock: () => t,
      save: (item, answer, now) => recordAnswer(db, content, item, answer, now),
      hasVoice: () => true,
      learnerLevel: prepared.learnerLevel,
      lightOf: (a) => answerLight(a, 'lynx')
    })
    while (run.phase !== 'done') {
      if (run.phase === 'intro') run.understood()
      else if (run.phase === 'feedback') run.next()
      else {
        const q = run.question
        const card = run.item?.card
        if (!q || !card) break
        const p = Math.min(0.98, success + card.stability / 200)
        const right = rng() < p
        const ms = 4000 + rng() * 8000
        let input = right ? q.solution : 'zzz'
        if (!right && q.kind === 'choice') {
          input = (q as RecognizeQuestion).choices.find((c) => c !== q.solution) ?? ''
        }
        t += ms
        await run.submit({ input, hint: 0 })
        t += 15e3 - ms
      }
    }
    const { answers, ok } = run.tally
    if (answers > 0) {
      await finishSession(db, content, { kind: 'daily', startedAt, answers, ok }, t, rng)
    }
    const familiar = await loadFamiliar(db, content, t)
    const cards = await db.cards.where('lang').equals('es').toArray()
    const of = (ex: number) => cards.filter((c) => c.exercise === ex)
    const seen = new Set<WordId>(of(EX.recognize).map((c) => c.wordId))
    const byWord = new Map<WordId, typeof cards>()
    for (const c of cards) byWord.set(c.wordId, [...(byWord.get(c.wordId) ?? []), c])
    let mag1 = 0
    for (const [id, list] of byWord) {
      const word = content.byId.get(id)
      if (word && magnitude(list, wordExercises(word, content).exists) === 1) mag1++
    }
    rows.push({
      day,
      answers: run.tally.answers,
      reviews: prepared.reviews,
      fresh: prepared.fresh,
      seen: seen.size,
      retained: of(EX.recognize).filter((c) => isRetained(c)).length,
      written: of(EX.write).filter((c) => isRetained(c)).length,
      mag1,
      dictation21: of(EX.dictation).filter((c) => c.state === 2 && c.stability >= 21).length,
      comets: cards.filter(isComet).length,
      cards: cards.length,
      byExercise: [1, 2, 3, 4, 5, 6].map((ex) => of(ex).length),
      light: familiar?.light ?? 0,
      stage: familiar?.row.stage ?? 0
    })
    const next = new Date(t + 86400e3)
    next.setHours(9, 0, 0, 0)
    t = next.getTime()
  }
  db.close()
  return rows
}
