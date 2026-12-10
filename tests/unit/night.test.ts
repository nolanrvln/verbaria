import { describe, expect, it } from 'vitest'
import { indexContent } from '../../src/content/load'
import type { Word, WordId } from '../../src/content/types'
import type { CardRow, Exercise } from '../../src/db/types'
import { pickTip, type TipContext } from '../../src/features/night/tips'
import { moonPhase, observedNights, streak } from '../../src/features/stats/nights'
import { cardsByWord, isConstellationComplete, skyOverview } from '../../src/features/stats/sky'
import { startAsBeginner } from '../../src/features/session/store'
import { freshDb } from './helpers'

const at = (iso: string) => new Date(iso).getTime()

const word = (target: string, rank: number, theme = 'casa'): Word => ({
  id: `es:${target}`,
  lang: 'es',
  level: 'A1',
  theme,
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

describe('nuits d’observation et série', () => {
  const reviews = [
    { lang: 'es' as const, wordId: 'es:uno' as const, at: at('2026-03-08T21:00:00') },
    // avant 4 h : nuit du 9
    { lang: 'es' as const, wordId: 'es:uno' as const, at: at('2026-03-10T03:30:00') },
    { lang: 'es' as const, wordId: 'es:uno' as const, at: at('2026-03-10T20:00:00') },
    { lang: 'es' as const, wordId: 'es:uno' as const, at: at('2026-03-10T22:00:00') },
    { lang: 'it' as const, wordId: 'it:uno' as const, at: at('2026-03-07T20:00:00') }
  ]
  const known: ReadonlySet<WordId> = new Set(['es:uno', 'it:uno'])

  it('une nuit par journée de 4 h à 4 h, dans la langue seulement', () => {
    expect(observedNights(reviews, 'es', known)).toEqual(['2026-03-08', '2026-03-09', '2026-03-10'])
    expect(observedNights(reviews, 'it', known)).toEqual(['2026-03-07'])
  })

  it('une nuit où seuls des mots retirés du contenu ont été révisés ne compte pas (D15)', () => {
    const retired = {
      lang: 'es' as const,
      wordId: 'es:retirado' as const,
      at: at('2026-03-07T21:00:00')
    }
    expect(observedNights([...reviews, retired], 'es', known)[0]).toBe('2026-03-08')
    expect(
      streak(observedNights([...reviews, retired], 'es', known), at('2026-03-10T23:00:00'))
    ).toBe(3)
  })

  it('série jusqu’à aujourd’hui, ou jusqu’à hier tant que la nuit n’est pas finie', () => {
    const nights = observedNights(reviews, 'es', known)
    expect(streak(nights, at('2026-03-10T23:00:00'))).toBe(3)
    expect(streak(nights, at('2026-03-11T03:59:00'))).toBe(3)
    expect(streak(nights, at('2026-03-11T20:00:00'))).toBe(3)
    expect(streak(nights, at('2026-03-12T20:00:00'))).toBe(0)
  })

  it('traverse le changement d’heure', () => {
    const nights = ['2026-03-28', '2026-03-29', '2026-03-30']
    expect(streak(nights, at('2026-03-30T22:00:00'))).toBe(3)
  })

  it('la lune est pleine au 7ᵉ jour', () => {
    expect(moonPhase(0)).toBe(0)
    expect(moonPhase(7)).toBe(1)
    expect(moonPhase(12)).toBe(1)
  })
})

describe('constellations', () => {
  const none: ReadonlySet<WordId> = new Set()
  const words = [word('uno', 0), word('dos', 1), word('tres', 2)]

  it('achevée : tous les mots écrits sans aide ou présumés connus', () => {
    const written = (id: WordId) => [card(id, 1), card(id, 2, { stability: 4 })]
    const all = cardsByWord(words.flatMap((w) => written(w.id)))
    expect(isConstellationComplete(words, all, none)).toBe(true)

    // « uno » présumé connu (dans la liste figée, sans carte)
    const some = cardsByWord([...written('es:dos'), ...written('es:tres')])
    expect(isConstellationComplete(words, some, new Set(['es:uno']))).toBe(true)
    expect(isConstellationComplete(words, some, none)).toBe(false)

    // Reconnaître retenu ne suffit pas
    const recognized = cardsByWord(words.map((w) => card(w.id, 1, { stability: 30 })))
    expect(isConstellationComplete(words, recognized, none)).toBe(false)
    expect(isConstellationComplete([], all, none)).toBe(false)
  })

  it('aperçu du ciel : étoiles, constellations, comètes', () => {
    const content = indexContent('es', [...words, word('rojo', 3, 'colores')])
    const cards = [
      card('es:rojo', 1),
      card('es:rojo', 2, { stability: 5 }),
      card('es:uno', 1, { lapses: 7, stability: 2 }),
      card('es:fantasma', 1)
    ]
    expect(skyOverview(content, cards, none)).toEqual({
      discovered: 2,
      complete: 1,
      constellations: 2,
      comets: 1
    })
  })
})

describe('conseils de la Nuit', () => {
  const base: TipContext = {
    placement: 'test',
    started: 50,
    comets: 0,
    evolutionNear: false,
    noVoice: false
  }
  const now = at('2026-03-10T20:00:00')

  it('un seul conseil, dans l’ordre des règles', () => {
    expect(pickTip(base, {}, now)).toBeNull()
    expect(pickTip({ ...base, noVoice: true, comets: 3 }, {}, now)).toBe('comets')
    expect(pickTip({ ...base, placement: 'beginner', started: 5, comets: 9 }, {}, now)).toBe(
      'placement'
    )
    expect(pickTip({ ...base, placement: 'beginner', started: 20 }, {}, now)).toBeNull()
    expect(pickTip({ ...base, placement: null, started: 0 }, {}, now)).toBe('placement')
    expect(pickTip({ ...base, comets: 2, noVoice: true }, {}, now)).toBe('no-voice')
  })

  it('évolution proche : après les comètes, avant l’absence de voix', () => {
    const near = { ...base, evolutionNear: true, noVoice: true }
    expect(pickTip(near, {}, now)).toBe('evolution')
    expect(pickTip({ ...near, comets: 3 }, {}, now)).toBe('comets')
  })

  it('un conseil écarté laisse place au suivant, puis revient le lendemain à 4 h', () => {
    const ctx = { ...base, comets: 4, noVoice: true }
    const dismissed = { comets: '2026-03-10' }
    expect(pickTip(ctx, dismissed, now)).toBe('no-voice')
    expect(pickTip(ctx, dismissed, at('2026-03-11T03:00:00'))).toBe('no-voice')
    expect(pickTip(ctx, dismissed, at('2026-03-11T04:00:00'))).toBe('comets')
  })

  it('« Je débute » enregistre un placement d’origine « beginner »', async () => {
    const profile = await startAsBeginner(freshDb(), 'es', now)
    expect(profile.placement).toMatchObject({ level: 'A1', presumedKnown: [], source: 'beginner' })
  })
})
