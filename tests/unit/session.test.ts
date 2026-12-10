import { describe, expect, it } from 'vitest'
import { loadContent, type LangContent } from '../../src/content/load'
import type { VerbariaDb } from '../../src/db/db'
import type { CardRow } from '../../src/db/types'
import type { Word } from '../../src/content/types'
import { label, type RecognizeQuestion } from '../../src/features/exercises/recognize/rules'
import type { WriteQuestion } from '../../src/features/exercises/write/rules'
import { EX } from '../../src/features/srs/exercises'
import { answerLight } from '../../src/features/familiar/light'
import { SessionRun } from '../../src/features/session/run.svelte'
import {
  prepareSession,
  recordAnswer,
  startAsBeginner,
  type SessionItem
} from '../../src/features/session/store'
import { freshDb } from './helpers'

const at = (iso: string) => new Date(iso).getTime()
let seed = 7
const rng = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

function runner(db: VerbariaDb, content: LangContent, items: SessionItem[], clock: { t: number }) {
  return new SessionRun(items, {
    content,
    rng,
    clock: () => clock.t,
    save: (item, answer, now) => recordAnswer(db, content, item, answer, now)
  })
}

/** Répond juste à tout, 4 s par question. */
async function answerAll(run: SessionRun, clock: { t: number }, rightAnswer = true) {
  let guard = 0
  while (run.phase !== 'done' && guard++ < 500) {
    if (run.phase === 'intro') run.understood()
    else if (run.phase === 'ask') {
      clock.t += 4000
      const q = run.question
      const input =
        q?.kind === 'choice'
          ? rightAnswer
            ? (q as RecognizeQuestion).solution
            : ((q as RecognizeQuestion).choices.find((c) => c !== q.solution) ?? '')
          : rightAnswer
            ? (q as WriteQuestion).solution
            : 'zzz'
      await run.submit({ input, hint: 0 })
    } else run.next()
  }
}

describe('séance (base réelle, contenu espagnol)', () => {
  it('première séance : 6 mots présentés, puis révisions le lendemain', async () => {
    const db = freshDb()
    await db.open()
    const content = await loadContent('es')
    const clock = { t: at('2026-03-10T20:00:00') }
    const profile = await startAsBeginner(db, 'es', clock.t)

    const first = await prepareSession(db, content, profile, clock.t)
    expect(first.reviews).toBe(0)
    expect(first.fresh).toBe(6)
    expect(first.items.map((i) => i.word.id)).toEqual(content.words.slice(0, 6).map((w) => w.id))

    const run = runner(db, content, first.items, clock)
    expect(run.phase).toBe('intro')
    await answerAll(run, clock)
    expect(run.tally.newWords).toBe(6)
    // Étapes courtes : chaque mot nouveau revient au moins une fois
    expect(run.tally.answers).toBeGreaterThan(6)
    expect(run.dots.every((d) => d !== null)).toBe(true)
    expect(await db.cards.count()).toBe(6)
    const reviews = await db.reviews.toArray()
    expect(reviews).toHaveLength(run.tally.answers)
    expect(reviews[0]).toMatchObject({ exercise: EX.recognize, verdict: 'ok', hint: 0 })
    expect(reviews[0]?.durationMs).toBe(4000)

    // Même soir : le quota est épuisé
    const again = await prepareSession(db, content, profile, clock.t + 60_000)
    expect(again.fresh).toBe(0)

    // Lendemain : 6 nouveaux mots, mais pas de révision (« Bien » deux fois → 2 jours)
    const tomorrow = await prepareSession(db, content, profile, at('2026-03-11T20:00:00'))
    expect(tomorrow).toMatchObject({ reviews: 0, fresh: 6 })
    // Surlendemain, dès le matin : révisions dues d'abord, puis 6 nouveaux mots
    const next = await prepareSession(db, content, profile, at('2026-03-12T08:00:00'))
    expect(next.reviews).toBeGreaterThan(0)
    expect(next.fresh).toBe(6)
    expect(next.items.slice(0, next.reviews).every((i) => !i.isNew)).toBe(true)
    db.close()
  })

  it('lumière par réponse : « +N » affiché et cumul de la séance', async () => {
    const db = freshDb()
    await db.open()
    const content = await loadContent('es')
    const clock = { t: at('2026-03-10T20:00:00') }
    const profile = await startAsBeginner(db, 'es', clock.t)
    const { items } = await prepareSession(db, content, profile, clock.t)
    const run = new SessionRun(items.slice(0, 2), {
      content,
      rng,
      clock: () => clock.t,
      save: (item, answer, now) => recordAnswer(db, content, item, answer, now),
      lightOf: (a) => answerLight(a, 'lynx')
    })
    run.understood()
    clock.t += 3000
    await run.submit({ input: (run.question as RecognizeQuestion).solution, hint: 0 })
    expect(run.outcome?.light).toBe(15)
    run.next()
    await answerAll(run, clock)
    expect(run.tally.light).toBe(15 * run.tally.answers)
    db.close()
  })

  it('une réponse fausse revient dans la séance et compte un point rouge', async () => {
    const db = freshDb()
    await db.open()
    const content = await loadContent('es')
    const clock = { t: at('2026-03-10T20:00:00') }
    const profile = await startAsBeginner(db, 'es', clock.t)
    const { items } = await prepareSession(db, content, profile, clock.t)
    const run = runner(db, content, items.slice(0, 1), clock)
    run.understood()
    const q = run.question as RecognizeQuestion
    clock.t += 3000
    await run.submit({ input: q.choices.find((c) => c !== q.solution) ?? '', hint: 0 })
    expect(run.outcome?.correction.verdict).toBe('wrong')
    expect(run.outcome?.rating).toBe(1)
    expect(run.queue).toHaveLength(2)
    expect(run.dots).toEqual(['wrong', null])
    run.next()
    expect(run.phase).toBe('ask')
    expect(run.item && label(run.item.word)).toBe(q.solution)
    db.close()
  })

  it('Écrire est débloqué quand Reconnaître est retenu, pour le lendemain', async () => {
    const db = freshDb()
    await db.open()
    const content = await loadContent('es')
    const word = content.words[0] as Word
    const now = at('2026-03-10T20:00:00')
    await db.cards.put({
      wordId: word.id,
      exercise: EX.recognize,
      lang: 'es',
      due: now,
      stability: 3.5,
      difficulty: 5,
      scheduledDays: 3,
      learningSteps: 0,
      reps: 3,
      lapses: 0,
      state: 2,
      lastReview: now - 3 * 86400e3,
      createdAt: now - 10 * 86400e3
    })
    const card = (await db.cards.get([word.id, EX.recognize])) as CardRow
    const saved = await recordAnswer(
      db,
      content,
      { word, card, isNew: false },
      { correction: { verdict: 'ok', expected: null }, hint: 0, rating: 4, durationMs: 2000 },
      now
    )
    expect(saved.card.stability).toBeGreaterThanOrEqual(4)
    expect(saved.unlocked).toEqual([EX.write])
    const write = await db.cards.get([word.id, EX.write])
    expect(write?.due).toBe(now + 86400e3)
    db.close()
  })
})
