import { describe, expect, it } from 'vitest'
import { indexContent, loadContent } from '../../src/content/load'
import { parseDeck } from '../../src/content/parse.js'
import type { Word } from '../../src/content/types'
import { cloze, findCloze } from '../../src/features/exercises/cloze/rules'
import { dictation, isPosedAsWrite } from '../../src/features/exercises/dictation/rules'
import { EX } from '../../src/features/srs/exercises'

const es = await loadContent('es')
const deck = `# t
empezar|commencer|v|Empecé ayer.|J'ai commencé hier.
comenzar|commencer|v|Comienzo hoy.|Je commence aujourd'hui.
el trabajo|le travail|n|Mi Trabajo es duro.|Mon travail est dur.
blanco|blanc|adj|La casa es blanca.|La maison est blanche.
tomar|prendre|v|Tomó el tren.|Il a pris le train.
el sol|le soleil|n||
el fin de semana / el finde|le week-end|n|El fin de semana descanso.|Le week-end je me repose.
la semana|la semaine|n|Una semana.|Une semaine.`
const words = parseDeck(deck, { lang: 'es', level: 'A1' }) as Word[]
const content = indexContent('es', words, '', es.conj)
const w = (first: string) => words.find((x) => x.target[0] === first) as Word
const ctx = (hasVoice: boolean) => ({
  content,
  rng: () => 0.5,
  hasVoice,
  learnerLevel: 'A1' as const
})

describe('Phrase à trous', () => {
  it('existe seulement si le mot se retrouve dans son exemple', () => {
    expect(cloze.exists(w('el trabajo'), content)).toBe(true)
    expect(cloze.exists(w('el sol'), content)).toBe(false)
    // Pas de flexion d'adjectif (règle du prototype)
    expect(cloze.exists(w('blanco'), content)).toBe(false)
  })
  it('retire l’article et ignore la casse, en gardant la forme de la phrase', () => {
    expect(findCloze(w('el trabajo'), content.conj)).toEqual({
      before: 'Mi ',
      answer: 'Trabajo',
      after: ' es duro.',
      base: null
    })
  })
  it('retrouve un verbe conjugué et affiche son infinitif', () => {
    expect(findCloze(w('empezar'), content.conj)).toMatchObject({
      answer: 'Empecé',
      base: 'empezar'
    })
    expect(findCloze(w('tomar'), content.conj)).toMatchObject({ answer: 'Tomó', base: 'tomar' })
  })
  it('prend la forme la plus longue d’abord', () => {
    expect(findCloze(w('el fin de semana'), content.conj)?.answer).toBe('El fin de semana')
  })
  it('montre la traduction et corrige sans synonymes', () => {
    const q = cloze.build(w('empezar'), ctx(true))
    expect(q.translation).toBe("J'ai commencé hier.")
    expect(cloze.grade(q, { input: 'empecé', hint: 0 }).verdict).toBe('ok')
    expect(cloze.grade(q, { input: 'empece', hint: 0 }).verdict).toBe('accent')
    // « comenzar » partage la traduction : refusé ici
    expect(cloze.grade(q, { input: 'comencé', hint: 0 })).toEqual({
      verdict: 'wrong',
      expected: null
    })
  })
})

describe('Dictée', () => {
  it('avec voix : on écrit le mot entendu, chronomètre après la lecture, sans synonymes', () => {
    const q = dictation.build(w('empezar'), ctx(true))
    expect(isPosedAsWrite(q)).toBe(false)
    expect(q).toMatchObject({ speakText: 'empezar', timerAfterSpeech: true })
    expect(q.presented).toBeUndefined()
    expect(dictation.grade(q, { input: 'empezar', hint: 0 }).verdict).toBe('ok')
    expect(dictation.grade(q, { input: 'comenzar', hint: 0 }).verdict).toBe('wrong')
  })
  it('accepte les autres formes du mot', () => {
    const q = dictation.build(w('el fin de semana'), ctx(true))
    expect(dictation.grade(q, { input: 'el finde', hint: 0 }).verdict).toBe('ok')
  })
  it('sans voix : posée comme Écrire, et la réponse le dit (D12)', () => {
    const q = dictation.build(w('empezar'), ctx(false))
    expect(isPosedAsWrite(q)).toBe(true)
    expect(q.presented).toBe(EX.write)
    expect(dictation.grade(q, { input: 'comenzar', hint: 0 })).toEqual({
      verdict: 'ok',
      expected: 'empezar'
    })
  })
})
