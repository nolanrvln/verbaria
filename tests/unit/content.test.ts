import { describe, expect, it } from 'vitest'
import { CONJ, CONTENT, langOf } from '../../src/content/languages.js'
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

  it('langOf lit la langue de l’identifiant', () => {
    expect(langOf('it:la casa')).toBe('it')
    expect(langOf('sans-langue')).toBeNull()
  })
})
