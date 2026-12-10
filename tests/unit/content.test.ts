import { describe, expect, it } from 'vitest'
import { CONJ, CONTENT, langOf } from '../../src/content/languages.js'
import { parseDeck, parseDecks } from '../../src/content/parse.js'
import { LANGS, LEVELS } from '../../src/content/types'

describe('contenu livré', () => {
  for (const lang of LANGS) {
    it(`${lang} : identifiants uniques au format langue:mot`, () => {
      const words = CONTENT[lang].load()
      expect(words.length).toBeGreaterThan(1000)
      const ids = new Set(words.map((w) => w.id))
      expect(ids.size).toBe(words.length)
      for (const w of words) {
        expect(w.id.startsWith(`${lang}:`)).toBe(true)
        expect(LEVELS).toContain(w.level)
      }
    })

    it(`${lang} : le moteur conjugue le premier verbe`, () => {
      const verb = CONTENT[lang].load().find((w) => w.type === 'v')
      expect(verb).toBeDefined()
      const forms = CONJ[lang].conjugate(verb?.target[0] ?? '')
      expect(forms).toHaveLength(6)
    })
  }

  it('@ garde l’identité d’origine après une correction d’orthographe', () => {
    const [fixed, plain] = parseDeck(
      'el/la estudiante|l’étudiant(e)|n|Soy estudiante.|Je suis étudiant.|@el estudiante\nel sol|le soleil|n|||@el sol',
      { lang: 'es', level: 'A1' }
    )
    expect(fixed).toMatchObject({ id: 'es:el estudiante', target: ['el', 'la estudiante'] })
    expect(fixed?.exFr).toBe('Je suis étudiant.')
    expect(plain).toMatchObject({ id: 'es:el sol', ex: '', exFr: '' })
    expect(parseDeck('el perro|le chien|n|a|b', { lang: 'es', level: 'A1' })[0]?.id).toBe(
      'es:el perro'
    )
  })

  it('deux lignes de même identité sont refusées, même dans deux fichiers', () => {
    const decks = [
      ['el gato|le chat|n|a|b', 'A1'],
      ['el gato|le matou|n|a|b|@el gato', 'A2']
    ]
    expect(() => parseDecks(decks, 'es')).toThrow('es:el gato')
  })

  it('langOf lit la langue de l’identifiant', () => {
    expect(langOf('it:la casa')).toBe('it')
    expect(langOf('sans-langue')).toBeNull()
  })
})
