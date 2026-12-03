import { describe, expect, it, vi } from 'vitest'
import { parseDeck } from '../../src/content/parse.js'
import type { Word } from '../../src/content/types'
import { echo } from '../../src/features/exercises/echo/rules'
import { compareSpeech, normWord, verdictOfScore } from '../../src/features/speech/compare'
import {
  listen,
  ListenError,
  speechMode,
  type Recognizer,
  type RecognizerClass
} from '../../src/features/speech/recognition'
import { RATING, rate } from '../../src/features/srs/rating'

describe('comparaison de la parole', () => {
  it('ignore accents, casse et ponctuation', () => {
    expect(normWord('¿Qué?')).toBe('que')
    expect(normWord("l'acqua,")).toBe("l'acqua")
    expect(compareSpeech('¿Qué hora es?', ['que hora es'], 'es').score).toBe(1)
  })
  it('compare mot à mot et marque les mots manqués', () => {
    const m = compareSpeech('Mañana voy a la playa', ['mañana voy la playa'], 'es')
    expect(m.score).toBeCloseTo(0.8)
    expect(m.words.filter((w) => !w.ok).map((w) => w.text)).toEqual(['a'])
  })
  it('les mots en trop retirent un demi-mot', () => {
    expect(compareSpeech('Tengo hambre', ['yo tengo mucha hambre'], 'es').score).toBe(0.5)
  })
  it('accepte les nombres dits en chiffres', () => {
    expect(compareSpeech('Tengo tres hermanos', ['tengo 3 hermanos'], 'es').score).toBe(1)
    expect(compareSpeech('Ho venti anni', ['ho 20 anni'], 'it').score).toBe(1)
    expect(compareSpeech('Tengo tres hermanos', ['tengo 4 hermanos'], 'es').score).toBeLessThan(1)
  })
  it('garde la meilleure transcription et ignore les parenthèses', () => {
    const m = compareSpeech('Hola (informal), Ana', ['hola anna', 'hola ana'], 'es')
    expect(m).toMatchObject({ score: 1, heard: 'hola ana' })
  })
  it('seuils : 85 % juste, 60 % presque', () => {
    expect(verdictOfScore(0.85)).toBe('ok')
    expect(verdictOfScore(0.84)).toBe('close')
    expect(verdictOfScore(0.6)).toBe('close')
    expect(verdictOfScore(0.59)).toBe('wrong')
  })
})

const [word, bare] = parseDeck(
  `ir|aller|v|Mañana voy a la playa.|Demain je vais à la plage.
el sol|le soleil|n||`,
  { lang: 'es', level: 'A1' }
) as Word[]

describe('Répétition', () => {
  it('existe seulement avec une phrase d’exemple', () => {
    expect(echo.exists(word as Word, null as never)).toBe(true)
    expect(echo.exists(bare as Word, null as never)).toBe(false)
  })
  it('note par la reconnaissance, avec les mots manqués', () => {
    const q = echo.build(word as Word, null as never)
    const c = echo.grade(q, { input: 'mañana voy la playa', hint: 0 })
    expect(c.verdict).toBe('close')
    expect(c.marks?.find((m) => !m.ok)?.word).toBe('a')
    expect(c.heard).toBe('mañana voy la playa')
    expect(
      echo.grade(q, { input: 'x', alternatives: ['mañana voy a la playa'], hint: 0 }).verdict
    ).toBe('ok')
  })
  it('auto-évaluation : le verdict choisi', () => {
    const q = echo.build(word as Word, null as never)
    expect(echo.grade(q, { input: '', hint: 0, selfVerdict: 'close' })).toEqual({
      verdict: 'close',
      expected: null
    })
  })
  it('notes : juste → Bien, presque → Difficile, faux → À revoir, sans le temps', () => {
    const r = (verdict: 'ok' | 'close' | 'wrong', durationMs: number) =>
      rate({ verdict, hint: 0, durationMs, kind: 'spoken', expectedLength: 20 })
    expect(r('ok', 500)).toBe(RATING.good)
    expect(r('ok', 60_000)).toBe(RATING.good)
    expect(r('close', 500)).toBe(RATING.hard)
    expect(r('wrong', 500)).toBe(RATING.again)
  })
})

/** Reconnaissance simulée : `script` joue les événements après start(). */
function fakeRec(script: (rec: Recognizer) => void, available?: string): RecognizerClass {
  class Fake implements Recognizer {
    lang = ''
    interimResults = true
    maxAlternatives = 1
    continuous = true
    processLocally?: boolean
    onresult: Recognizer['onresult'] = null
    onerror: Recognizer['onerror'] = null
    onend: Recognizer['onend'] = null
    static last: Fake
    static available = available ? () => Promise.resolve(available) : undefined
    start() {
      Fake.last = this
      queueMicrotask(() => script(this))
    }
    stop() {
      this.onend?.()
    }
    abort() {}
  }
  return Fake
}
const results = (...t: string[]) => ({ results: [t.map((transcript) => ({ transcript }))] })

describe('reconnaissance vocale', () => {
  it('renvoie les transcriptions proposées', async () => {
    const Rec = fakeRec((r) => {
      r.onresult?.(results(' hola ', 'ola'))
      r.onend?.()
    })
    await expect(listen(Rec, { lang: 'es-ES' })).resolves.toEqual(['hola', 'ola'])
  })
  it.each([
    ['not-allowed', 'denied'],
    ['service-not-allowed', 'denied'],
    ['network', 'network'],
    ['no-speech', 'no-speech'],
    ['audio-capture', 'no-mic'],
    ['bad', 'failed']
  ])('erreur %s → repli %s', async (error, failure) => {
    const Rec = fakeRec((r) => {
      r.onerror?.({ error })
      r.onend?.()
    })
    await expect(listen(Rec, { lang: 'es-ES' })).rejects.toEqual(new ListenError(failure as never))
  })
  it('coupure automatique (Android) sans résultat : aucune parole', async () => {
    const Rec = fakeRec((r) => r.onend?.())
    await expect(listen(Rec, { lang: 'es-ES' })).rejects.toMatchObject({ failure: 'no-speech' })
  })
  it('arrêt forcé après le délai', async () => {
    vi.useFakeTimers()
    const Rec = fakeRec(() => {})
    const p = listen(Rec, { lang: 'es-ES', maxMs: 1000 })
    vi.advanceTimersByTime(1000)
    await expect(p).rejects.toMatchObject({ failure: 'no-speech' })
    vi.useRealTimers()
  })
  it('choix du mode : local, en ligne, auto-évaluation', async () => {
    expect(await speechMode(null, 'es-ES', true)).toBe('self')
    expect(
      await speechMode(
        fakeRec(() => {}),
        'es-ES',
        true
      )
    ).toBe('online')
    expect(
      await speechMode(
        fakeRec(() => {}),
        'es-ES',
        false
      )
    ).toBe('self')
    expect(
      await speechMode(
        fakeRec(() => {}, 'available'),
        'es-ES',
        false
      )
    ).toBe('local')
    expect(
      await speechMode(
        fakeRec(() => {}, 'downloadable'),
        'es-ES',
        false
      )
    ).toBe('self')
  })
})
