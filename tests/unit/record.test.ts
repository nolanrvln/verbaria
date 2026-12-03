import { describe, expect, it } from 'vitest'
import { loadContent } from '../../src/content/load'
import type { Word } from '../../src/content/types'
import { SessionRun } from '../../src/features/session/run.svelte'
import { recordAnswer, type SessionItem } from '../../src/features/session/store'
import { EX } from '../../src/features/srs/exercises'
import { newCard } from '../../src/features/srs/scheduler'
import type { Exercise } from '../../src/db/types'
import { freshDb } from './helpers'

const content = await loadContent('es')
const word = content.words.find((w) => w.ex && w.type === 'n') as Word

async function answerOnce(
  exercise: Exercise,
  hasVoice: boolean,
  submit: (q: SessionRun) => Promise<void>
) {
  const db = freshDb()
  let t = new Date('2026-06-10T09:00:00').getTime()
  const item: SessionItem = { word, card: newCard(word.id, exercise, 'es', t), isNew: false }
  const run = new SessionRun([item], {
    content,
    rng: () => 0.5,
    clock: () => t,
    hasVoice: () => hasVoice,
    save: (i, a, now) => recordAnswer(db, content, i, a, now)
  })
  t += 60_000
  await submit(run)
  return { reviews: await db.reviews.toArray(), run }
}

describe('réponse enregistrée (v3)', () => {
  it('Dictée sans voix : l’exercice présenté est Écrire', async () => {
    const { reviews } = await answerOnce(EX.dictation, false, (run) =>
      run.submit({ input: word.target[0] ?? '', hint: 0 })
    )
    expect(reviews[0]).toMatchObject({
      exercise: EX.dictation,
      presented: EX.write,
      selfRated: false
    })
  })

  it('Dictée avec voix : rien de plus', async () => {
    const { reviews } = await answerOnce(EX.dictation, true, (run) =>
      run.submit({ input: word.target[0] ?? '', hint: 0 })
    )
    expect(reviews[0]).toMatchObject({ verdict: 'ok', presented: null, selfRated: false })
  })

  it('Répétition auto-évaluée : la note le dit, le temps ne compte pas', async () => {
    const { reviews } = await answerOnce(EX.echo, true, (run) =>
      run.submit({ input: '', hint: 0, selfVerdict: 'close' })
    )
    expect(reviews[0]).toMatchObject({
      verdict: 'close',
      rating: 2,
      selfRated: true,
      presented: null
    })
  })

  it('Dictée : le chronomètre repart à la fin de la lecture', async () => {
    let t = 0
    const db = freshDb()
    const item: SessionItem = { word, card: newCard(word.id, EX.dictation, 'es', t), isNew: false }
    const run = new SessionRun([item], {
      content,
      rng: () => 0.5,
      clock: () => t,
      save: (i, a, now) => recordAnswer(db, content, i, a, now)
    })
    t = 5000 // lecture
    run.startTimer()
    t = 7000
    await run.submit({ input: word.target[0] ?? '', hint: 0 })
    expect((await db.reviews.toArray())[0]?.durationMs).toBe(2000)
  })
})
