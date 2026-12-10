import { beforeEach, describe, expect, it } from 'vitest'
import { indexContent } from '../../src/content/load'
import type { Level, Word, WordId } from '../../src/content/types'
import type { VerbariaDb } from '../../src/db/db'
import type { ReviewRow } from '../../src/db/types'
import {
  awaken,
  finishSession,
  loadFamiliar,
  rename,
  type FinishedSession
} from '../../src/features/familiar/store'
import { startAsBeginner } from '../../src/features/session/store'
import { EX } from '../../src/features/srs/exercises'
import { freshDb } from './helpers'

const at = (iso: string) => new Date(iso).getTime()
const now = at('2026-03-10T20:00:00')
const DAY = 86400_000

const word = (id: string, level: Level): Word => ({
  id: `es:${id}`,
  lang: 'es',
  level,
  theme: 'casa',
  type: 'n',
  rank: 0,
  target: [id],
  native: [id],
  ex: '',
  exFr: ''
})
const content = indexContent('es', [word('a', 'A1'), word('b', 'A1'), word('c', 'A2')])

/** `n` réponses justes en Reconnaître (15 de lumière chacune pour le lynx). */
const reviews = (n: number, time = now): ReviewRow[] =>
  Array.from({ length: n }, () => ({
    wordId: 'es:a',
    exercise: EX.recognize,
    lang: 'es',
    at: time,
    verdict: 'ok',
    hint: 0,
    rating: 3,
    durationMs: 3000,
    expected: null,
    presented: null,
    selfRated: false
  }))

const session = (answers = 10, ok = 5): FinishedSession => ({
  kind: 'daily',
  startedAt: now - 600_000,
  answers,
  ok
})
const never = () => 0.99

let db: VerbariaDb

beforeEach(async () => {
  db = freshDb()
  await db.open()
  await startAsBeginner(db, 'es', now)
  await awaken(db, 'es', '  Lucero  ', 0, now)
})

/** Tous les mots présumés connus : la condition de maîtrise est remplie. */
const presume = (ids: WordId[]) =>
  db.profiles.update('es', (p) => {
    if (p.placement) p.placement.presumedKnown = ids
  })
const presumeAll = () => presume(content.words.map((w) => w.id))

describe('éveil et nom', () => {
  it('éveil : stade 0, chroma tiré, nom nettoyé', async () => {
    expect(await db.familiars.get('es')).toEqual({
      lang: 'es',
      name: 'Lucero',
      awakenedAt: now,
      chroma: 0,
      stage: 0,
      evolvedAt: [now, null, null, null, null]
    })
  })

  it('renommer ; un nom vide ne change rien', async () => {
    await rename(db, 'es', 'Estrella')
    await rename(db, 'es', '   ')
    expect((await db.familiars.get('es'))?.name).toBe('Estrella')
  })
})

describe('fin de séance', () => {
  it('garde la séance : +20 de lumière', async () => {
    await db.reviews.bulkAdd(reviews(2))
    await finishSession(db, content, session(), now, never)
    expect(await db.sessions.count()).toBe(1)
    expect((await loadFamiliar(db, content, now))?.light).toBe(50)
  })

  it('sans les deux conditions, pas d’évolution', async () => {
    await db.reviews.bulkAdd(reviews(600))
    expect((await finishSession(db, content, session(), now, never)).evolvedTo).toBeNull()
  })

  it('présumés connus + lumière : une évolution par séance, le stade ne recule pas', async () => {
    await presumeAll()
    await db.reviews.bulkAdd(reviews(2100)) // 31 500 : stades 1 et 2 atteignables
    const first = await finishSession(db, content, session(), now, never)
    expect(first.evolvedTo).toBe(1)
    const second = await finishSession(db, content, session(), now + 1000, never)
    expect(second.evolvedTo).toBe(2)
    expect((await db.familiars.get('es'))?.evolvedAt).toEqual([now, now, now + 1000, null, null])
    // Plus de présumés connus : le stade reste acquis
    await presume([])
    await finishSession(db, content, session(), now + 2000, never)
    expect((await db.familiars.get('es'))?.stage).toBe(2)
  })

  it('évolution proche quand les deux conditions sont à 90 %', async () => {
    await presumeAll()
    await db.reviews.bulkAdd(reviews(480)) // 7 200
    expect((await loadFamiliar(db, content, now))?.near).toBe(true)
  })

  it('série de 30 nuits : chroma rare accordé une seule fois', async () => {
    const days = Array.from({ length: 30 }, (_, i) => reviews(1, now - i * DAY)).flat()
    await db.reviews.bulkAdd(days)
    expect((await finishSession(db, content, session(), now, never)).chroma).toBe(1)
    expect(await db.grants.get('es:chroma:serie-30')).toEqual({
      key: 'es:chroma:serie-30',
      at: now
    })
    await db.familiars.update('es', { chroma: 0 })
    expect((await finishSession(db, content, session(), now, never)).chroma).toBeNull()
  })

  it('séance parfaite : 5 % de chances de monter d’un cran', async () => {
    expect((await finishSession(db, content, session(30, 30), now, () => 0.01)).chroma).toBe(1)
    expect((await finishSession(db, content, session(30, 29), now, () => 0.01)).chroma).toBeNull()
    expect((await finishSession(db, content, session(30, 30), now, never)).chroma).toBeNull()
  })
})

describe('sommeil', () => {
  it('dort après 2 nuits sans réponse, se réveille à la suivante', async () => {
    expect((await loadFamiliar(db, content, now))?.asleep).toBe(false)
    await db.reviews.bulkAdd(reviews(1, now - 3 * DAY))
    expect((await loadFamiliar(db, content, now))?.asleep).toBe(true)
    await db.reviews.bulkAdd(reviews(1, now))
    expect((await loadFamiliar(db, content, now))?.asleep).toBe(false)
  })
})
