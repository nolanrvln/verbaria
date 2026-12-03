import { describe, expect, it } from 'vitest'
import { loadContent } from '../../src/content/load'
import type { ConjugationEngine, Level, Word } from '../../src/content/types'
import {
  conjugation,
  openTenses,
  referenceLevel
} from '../../src/features/exercises/conjugation/rules'

const es = await loadContent('es')
const it_ = await loadContent('it')
const verb = (lang: 'es' | 'it', inf: string) =>
  (lang === 'es' ? es : it_).words.find((w) => w.target[0] === inf) as Word
let seed = 7
const rng = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const ctx = (learnerLevel: Level, content = es) => ({ content, rng, hasVoice: true, learnerLevel })

describe('Conjugaison', () => {
  it('existe pour les verbes que le moteur sait conjuguer', () => {
    expect(conjugation.exists(verb('es', 'hablar'), es)).toBe(true)
    const noun = es.words.find((w) => w.type === 'n') as Word
    expect(conjugation.exists(noun, es)).toBe(false)
  })

  it('niveau de référence : le plus haut entre le mot et l’élève', () => {
    expect(referenceLevel('A1', 'B1')).toBe('B1')
    expect(referenceLevel('B2', 'A1')).toBe('B2')
  })

  it('tire temps et personne parmi les temps ouverts au niveau', () => {
    const word = { ...verb('es', 'hablar'), level: 'A1' as const }
    const seen = new Set<string>()
    for (let n = 0; n < 60; n++) {
      const q = conjugation.build(word, ctx('A2'))
      expect(openTenses(es.conj as ConjugationEngine, 'hablar', 'A2')).toContain(q.tense)
      seen.add(q.tense)
    }
    expect([...seen].sort()).toEqual(['imperfecto', 'indefinido', 'perfecto', 'presente'])
    for (let n = 0; n < 20; n++) expect(conjugation.build(word, ctx('A1')).tense).toBe('presente')
  })

  it('affiche infinitif, traduction, personne et temps en français', () => {
    const q = conjugation.build({ ...verb('es', 'hablar'), level: 'A1' }, ctx('A1'))
    expect(q).toMatchObject({ infinitive: 'hablar', translation: 'parler', tenseName: 'présent' })
    expect((es.conj as ConjugationEngine).PERSONS).toContain(q.person)
  })

  it('juste, accent oublié ou faux', () => {
    const q = { ...conjugation.build(verb('es', 'hablar'), ctx('A1')), solution: 'habló' }
    expect(conjugation.grade(q, { input: 'habló', hint: 0 }).verdict).toBe('ok')
    expect(conjugation.grade(q, { input: 'hablo', hint: 0 }).verdict).toBe('accent')
    expect(conjugation.grade(q, { input: 'habla', hint: 0 }).verdict).toBe('wrong')
  })

  it('exige le pronom réfléchi (es, it)', () => {
    const q = conjugation.build({ ...verb('es', 'levantarse'), level: 'A1' }, ctx('A1'))
    const [pronoun, ...rest] = q.solution.split(' ')
    expect(['me', 'te', 'se', 'nos', 'os']).toContain(pronoun)
    expect(conjugation.grade(q, { input: rest.join(' '), hint: 0 }).verdict).toBe('wrong')
    expect(conjugation.grade(q, { input: q.solution, hint: 0 }).verdict).toBe('ok')

    const qi = conjugation.build({ ...verb('it', 'alzarsi'), level: 'A1' }, ctx('A1', it_))
    expect(qi.solution.split(' ').length).toBeGreaterThan(1)
    const bare = qi.solution.split(' ').slice(1).join(' ')
    expect(conjugation.grade(qi, { input: bare, hint: 0 }).verdict).toBe('wrong')
  })

  it('l’impératif ne demande jamais la première personne', () => {
    const word = { ...verb('es', 'hablar'), level: 'B1' as const }
    for (let n = 0; n < 80; n++) {
      const q = conjugation.build(word, ctx('B1'))
      if (q.tense === 'imperativo') expect(q.person).not.toBe('yo')
    }
  })
})
