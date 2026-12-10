import { describe, expect, it } from 'vitest'
import { checkLock, growLock, readLock } from '../../scripts/ids-lock.mjs'
import { CONTENT } from '../../src/content/languages.js'
import { LANGS } from '../../src/content/types'

const words = (...ids: string[]) => ids.map((id) => ({ id }))
const lock = { ids: { es: ['es:el estudiante', 'es:hola'] }, retired: {} }

describe('verrou des identités (D15)', () => {
  it('une identité disparue est signalée avec la marche à suivre', () => {
    const errors = checkLock(lock, 'es', words('es:hola', 'es:el/la estudiante'))
    expect(errors).toContain(
      "es:el estudiante a disparu. Si tu as corrigé l'orthographe, ajoute `@el estudiante` à la ligne ; si tu as supprimé le mot, déclare-le dans `retired`."
    )
  })

  it('une identité nouvelle hors du verrou est signalée', () => {
    const errors = checkLock(lock, 'es', words('es:hola', 'es:el estudiante', 'es:el gato'))
    expect(errors).toEqual(["es:el gato n'est pas dans le verrou : lance `npm run ids:lock`."])
  })

  it('un mot déclaré dans retired peut disparaître', () => {
    const retiredLock = { ...lock, retired: { 'es:el estudiante': 'doublon de el alumno' } }
    expect(checkLock(retiredLock, 'es', words('es:hola'))).toEqual([])
  })

  it('le verrou ne fait que grandir', () => {
    const grown = growLock(lock, 'es', words('es:el gato'))
    expect(grown.ids.es).toEqual(['es:el estudiante', 'es:el gato', 'es:hola'])
    // Retirer une identité du verrou, ou une entrée de retired, est refusé
    const shrunk = { ids: { es: ['es:hola'] }, retired: {} }
    expect(checkLock(shrunk, 'es', words('es:hola'), lock)).toEqual([
      'es:el estudiante a été retiré du verrou : le verrou ne fait que grandir.'
    ])
    const previous = { ...lock, retired: { 'es:el estudiante': 'raison' } }
    expect(checkLock(lock, 'es', words('es:hola', 'es:el estudiante'), previous)).toHaveLength(1)
  })

  for (const lang of LANGS) {
    it(`${lang} : le contenu livré respecte le verrou`, () => {
      expect(checkLock(readLock(), lang, CONTENT[lang].load())).toEqual([])
    })
  }
})
