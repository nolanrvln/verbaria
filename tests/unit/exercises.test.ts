import { describe, expect, it } from 'vitest'
import { parseDeck } from '../../src/content/parse.js'
import { indexContent, loadContent } from '../../src/content/load'
import type { Word } from '../../src/content/types'
import { check } from '../../src/features/exercises/normalize'
import { distractors, label, recognize } from '../../src/features/exercises/recognize/rules'
import { shareTranslation, synonymsOf } from '../../src/features/exercises/synonyms'
import { hintText, write } from '../../src/features/exercises/write/rules'
import { wordExercises } from '../../src/features/exercises/catalog'
import { EX } from '../../src/features/srs/exercises'

const deck = `# acciones
empezar|commencer|v|Empiezo hoy.|Je commence aujourd'hui.
comenzar|commencer|v|Comienzo hoy.|Je commence aujourd'hui.
terminar|finir / terminer|v|Termino tarde.|Je finis tard.
comer|manger|v|Como pan.|Je mange du pain.
beber|boire|v|Bebo agua.|Je bois de l'eau.
el trabajo|le travail|n|Mi trabajo.|Mon travail.
# casa
la televisión / la tele|la télévision|n|Veo la tele.|Je regarde la télé.
mañana|demain|adv|Hasta mañana.|À demain.
¿qué tal?|ça va ?|expr|¿Qué tal estás?|Comment ça va ?
l'acqua|l'eau|n|Bevo l'acqua.|Je bois de l'eau.
dormir|dormir|v|Duermo.|Je dors.
la mesa|la table|n|La mesa.|La table.`
const words = parseDeck(deck, { lang: 'es', level: 'A1' }) as Word[]
const content = indexContent('es', words)
const w = (id: string) => content.byId.get(`es:${id}`) as Word
let seed = 1
const rng = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const ctx = { content, rng, hasVoice: true, learnerLevel: 'A1' as const }

describe('notation (normalisation du prototype)', () => {
  it('casse, ponctuation, accents, articles', () => {
    expect(check('el perro', ['el perro'])).toBe('ok')
    expect(check('  El Perro. ', ['el perro'])).toBe('ok')
    expect(check('perro', ['el perro'])).toBe('article')
    expect(check('la perro', ['el perro'])).toBe('article')
    expect(check('acqua', ["l'acqua"])).toBe('article')
    expect(check('manana', ['mañana'])).toBe('accent')
    expect(check('que tal', ['¿qué tal?'])).toBe('accent')
    expect(check('gato', ['el perro'])).toBe('wrong')
    expect(check('   ', ['el perro'])).toBe('wrong')
  })
  it('« / » sépare les réponses acceptées', () => {
    const tele = w('la televisión / la tele')
    expect(tele.target).toEqual(['la televisión', 'la tele'])
    expect(check('la tele', tele.target)).toBe('ok')
    expect(check('la television', tele.target)).toBe('accent')
  })
})

describe('Écrire', () => {
  it('accepte un synonyme avec « on attendait… » (R4)', () => {
    const q = write.build(w('empezar'), ctx)
    expect(write.grade(q, { input: 'comenzar', hint: 0 })).toEqual({
      verdict: 'ok',
      expected: 'empezar'
    })
    expect(write.grade(q, { input: 'empezar', hint: 0 })).toEqual({ verdict: 'ok', expected: null })
    expect(write.grade(q, { input: 'beber', hint: 0 }).verdict).toBe('wrong')
  })
  it('indices : initiales puis une lettre sur deux', () => {
    expect(hintText('el perro', 1)).toBe('e_ p____')
    expect(hintText('el perro', 2)).toBe('e_ p_r_o')
    expect(hintText('¿qué tal?', 1)).toBe('¿q__ t__?')
    expect(hintText("l'acqua", 1)).toBe("l'a____")
    expect(hintText("l'acqua", 2)).toBe("l'a_q_a")
    expect(hintText('x', 0)).toBe('')
  })
})

describe('Reconnaître', () => {
  it('4 propositions, dont la bonne, toutes de traductions distinctes (R4)', () => {
    for (let i = 0; i < 50; i++) {
      const q = recognize.build(w('empezar'), ctx)
      expect(q.choices).toHaveLength(4)
      expect(q.choices).toContain('commencer')
      expect(new Set(q.choices).size).toBe(4)
    }
  })
  it('pièges du même thème, de préférence du même type', () => {
    const picks = distractors(w('el trabajo'), content, rng)
    // Un seul autre nom dans le thème : les deux autres sont des verbes du thème
    expect(picks.map((p) => p.theme)).toEqual(['acciones', 'acciones', 'acciones'])
    const verbs = distractors(w('comer'), content, rng)
    expect(verbs.every((p) => p.type === 'v' && p.theme === 'acciones')).toBe(true)
    expect(verbs.filter((p) => shareTranslation(p, w('empezar'))).length).toBeLessThanOrEqual(1)
  })
  it('juste seulement sur la bonne traduction', () => {
    const q = recognize.build(w('comer'), ctx)
    expect(recognize.grade(q, { input: label(w('comer')), hint: 0 }).verdict).toBe('ok')
    expect(recognize.grade(q, { input: 'boire', hint: 0 }).verdict).toBe('wrong')
  })
})

describe('contenu réel', () => {
  it('chaque mot espagnol a 4 propositions sans traduction commune (R4)', async () => {
    const es = await loadContent('es')
    for (const word of es.words) {
      const q = recognize.build(word, { ...ctx, content: es })
      expect(q.choices).toHaveLength(4)
      const picked = q.choices.map((c) => es.words.find((x) => label(x) === c) as Word)
      for (let i = 0; i < 4; i++)
        for (let j = i + 1; j < 4; j++)
          expect(shareTranslation(picked[i] as Word, picked[j] as Word)).toBe(false)
    }
  })
})

describe('synonymes et catalogue', () => {
  it('synonymes : même traduction, autre mot', () => {
    expect(synonymsOf(w('empezar'), content).map((s) => s.id)).toEqual(['es:comenzar'])
    expect(synonymsOf(w('comer'), content)).toEqual([])
  })
  it('J1 : Reconnaître et Écrire disponibles, le reste supposé exister', () => {
    const ex = wordExercises(w('comer'), content)
    expect(ex.available(EX.recognize) && ex.available(EX.write)).toBe(true)
    expect(ex.available(EX.conjugation)).toBe(false)
    expect(ex.exists(EX.conjugation)).toBe(true)
  })
})
