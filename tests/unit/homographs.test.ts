import { describe, expect, it } from 'vitest'
import { indexContent } from '../../src/content/load'
import { CONTENT } from '../../src/content/languages.js'
import type { Lang, Word } from '../../src/content/types'
import { synonymsOf } from '../../src/features/exercises/synonyms'

// R4 : les homographes français sont précisés dans le contenu, pour que l'un ne soit
// plus accepté à la place de l'autre ; les vrais synonymes le restent.
const content = (lang: Lang) => indexContent(lang, CONTENT[lang].load() as Word[])
const es = content('es')
const it_ = content('it')

const synonyms = (c: ReturnType<typeof content>, target: string) => {
  const word = c.words.find((w) => w.target[0] === target)
  if (!word) throw new Error(`Mot introuvable : ${target}`)
  return synonymsOf(word, c).map((w) => w.target[0])
}

describe('homographes et synonymes (R4)', () => {
  it.each([
    ['nueve', 'nuevo'],
    ['la camisa', 'la carpeta'],
    ['el mapa', 'el plan'],
    ['la tarde', 'la noche'],
    ['la oferta', 'el ascenso'],
    ['quedar', 'quedarse'],
    ['ojalá', 'con tal de que'],
    ['después', 'después de']
  ])('espagnol : %s n’est plus synonyme de %s', (a, b) => {
    expect(synonyms(es, a)).not.toContain(b)
  })

  it.each([
    ['nove', 'nuovo'],
    ['il volo', 'il furto'],
    ['la moglie', 'la donna'],
    ['brutto', 'cattivo'],
    ['di', 'da'],
    ['arrivare', 'succedere']
  ])('italien : %s n’est plus synonyme de %s', (a, b) => {
    expect(synonyms(it_, a)).not.toContain(b)
  })

  it('les vrais synonymes restent acceptés', () => {
    expect(synonyms(es, 'conseguir')).toContain('lograr')
    expect(synonyms(es, 'con tal de que')).toContain('siempre y cuando')
    expect(synonyms(it_, 'benché')).toContain('sebbene')
  })
})
