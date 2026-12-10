import { describe, expect, it } from 'vitest'
import { indexContent } from '../../src/content/load'
import type { Level, Word, WordId } from '../../src/content/types'
import type { CardRow, Exercise, Hint, Verdict } from '../../src/db/types'
import {
  isPerfect,
  perfectChroma,
  rollChroma,
  streakChroma
} from '../../src/features/familiar/chroma'
import {
  canEvolve,
  isEvolutionNear,
  progressOf,
  writtenShare
} from '../../src/features/familiar/evolution'
import { answerLight, totalLight } from '../../src/features/familiar/light'
import { isAsleep } from '../../src/features/familiar/sleep'
import { EX } from '../../src/features/srs/exercises'

const at = (iso: string) => new Date(iso).getTime()

const ans = (
  verdict: Verdict,
  exercise: Exercise = EX.write,
  hint: Hint = 0,
  presented: Exercise | null = null
) => ({ verdict, exercise, hint, presented })

describe('lumière', () => {
  it('verdicts : juste 10, presque 5, faux 1 (Reconnaître, chevêche)', () => {
    expect(answerLight(ans('ok', EX.recognize), 'owl')).toBe(10)
    for (const v of ['accent', 'article', 'close'] as const)
      expect(answerLight(ans(v, EX.recognize), 'owl')).toBe(5)
    expect(answerLight(ans('wrong', EX.recognize), 'owl')).toBe(1)
  })

  it('une bonne réponse avec indice compte comme presque', () => {
    expect(answerLight(ans('ok', EX.recognize, 1), 'owl')).toBe(5)
  })

  it('multiplicateurs par exercice, arrondis à l’unité', () => {
    const lynx = (ex: Exercise) => answerLight(ans('ok', ex), 'lynx')
    expect([EX.write, EX.cloze, EX.echo, EX.conjugation].map(lynx)).toEqual([13, 14, 17, 15])
    expect(answerLight(ans('accent', EX.write), 'lynx')).toBe(7) // 6,5 arrondi
  })

  it('exercice préféré × 1,5 : Reconnaître pour le lynx, Dictée pour la chevêche', () => {
    expect(answerLight(ans('ok', EX.recognize), 'lynx')).toBe(15)
    expect(answerLight(ans('ok', EX.dictation), 'owl')).toBe(24)
    expect(answerLight(ans('ok', EX.dictation), 'lynx')).toBe(16)
  })

  it('compte l’exercice réellement présenté (Dictée posée comme Écrire)', () => {
    expect(answerLight(ans('ok', EX.dictation, 0, EX.write), 'owl')).toBe(13)
  })

  it('+20 par séance terminée', () => {
    const answers = [ans('ok', EX.recognize), ans('wrong', EX.recognize)]
    expect(totalLight(answers, 0, 'owl')).toBe(11)
    expect(totalLight(answers, 3, 'owl')).toBe(71)
    expect(totalLight([], 2, 'lynx')).toBe(40)
  })
})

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

const written = (wordId: WordId): CardRow[] => [
  {
    wordId,
    exercise: EX.write,
    lang: 'es',
    due: 0,
    stability: 5,
    difficulty: 5,
    scheduledDays: 5,
    learningSteps: 0,
    reps: 3,
    lapses: 0,
    state: 2,
    lastReview: 0,
    createdAt: 0
  }
]

describe('évolution', () => {
  const content = indexContent('es', [
    word('a', 'A1'),
    word('b', 'A1'),
    word('c', 'A1'),
    word('d', 'A1'),
    word('e', 'A2')
  ])

  it('mots écrits sans aide et présumés connus comptent pour la part du niveau', () => {
    const cards = new Map([['es:a' as WordId, written('es:a')]])
    expect(writtenShare(content, 'A1', cards, new Set())).toBe(0.25)
    expect(writtenShare(content, 'A1', cards, new Set<WordId>(['es:b']))).toBe(0.5)
    expect(writtenShare(content, 'A2', cards, new Set())).toBe(0)
  })

  it('il faut les deux conditions', () => {
    expect(canEvolve(progressOf(0, 8000, 0.5))).toBe(true)
    expect(canEvolve(progressOf(0, 7999, 1))).toBe(false)
    expect(canEvolve(progressOf(0, 50000, 0.49))).toBe(false)
    expect(progressOf(1, 30000, 0.5)?.rule).toEqual({ light: 30000, level: 'A2' })
    expect(progressOf(4, 999999, 1)).toBeNull()
  })

  it('évolution proche : les deux conditions à 90 % ou plus', () => {
    expect(isEvolutionNear(progressOf(0, 7200, 0.45))).toBe(true)
    expect(isEvolutionNear(progressOf(0, 7199, 1))).toBe(false)
    expect(isEvolutionNear(progressOf(0, 8000, 0.44))).toBe(false)
    expect(isEvolutionNear(progressOf(4, 0, 0))).toBe(false)
  })
})

describe('chroma', () => {
  it('tirage à l’éveil : 85 % normal, 13 % rare, 2 % très rare', () => {
    expect([0, 0.0199, 0.02, 0.1499, 0.15, 0.99].map((r) => rollChroma(() => r))).toEqual([
      2, 2, 1, 1, 0, 0
    ])
  })

  it('série de 30 nuits : un familier normal devient rare', () => {
    expect(streakChroma(0, 29)).toBeNull()
    expect(streakChroma(0, 30)).toBe(1)
    expect(streakChroma(1, 45)).toBeNull()
  })

  it('séance parfaite : 30 réponses toutes justes, 5 % de chances de monter', () => {
    expect(isPerfect(30, 30)).toBe(true)
    expect(isPerfect(29, 29)).toBe(false)
    expect(isPerfect(40, 39)).toBe(false)
    expect(perfectChroma(0, () => 0.049)).toBe(1)
    expect(perfectChroma(1, () => 0.01)).toBe(2)
    expect(perfectChroma(0, () => 0.05)).toBeNull()
    expect(perfectChroma(2, () => 0)).toBeNull()
  })
})

describe('sommeil', () => {
  const now = at('2026-03-10T20:00:00')

  it('jamais avant la première réponse', () => {
    expect(isAsleep([], now)).toBe(false)
  })

  it('dort quand la dernière nuit date de 2 nuits ou plus', () => {
    expect(isAsleep(['2026-03-10'], now)).toBe(false)
    expect(isAsleep(['2026-03-09'], now)).toBe(false)
    expect(isAsleep(['2026-03-01', '2026-03-08'], now)).toBe(true)
    // À 3 h, la nuit est encore celle du 9 : le 8 n'est qu'à une nuit
    expect(isAsleep(['2026-03-08'], at('2026-03-10T03:00:00'))).toBe(false)
  })
})
