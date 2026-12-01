import { describe, expect, expectTypeOf, it } from 'vitest'
import { textsFor, type Texts } from '../../src/texts'
import type { TextOverrides } from '../../src/texts/types'

describe('catalogue de textes', () => {
  it('surcharge par édition', () => {
    expect(textsFor('uranographia').start).toBe('Commencer')
    expect(textsFor('toledo').start).toBe('Abrir el astrolabio')
    expect(textsFor('sidereus').start).toBe('Apri il cannocchiale')
  })

  it('les éditions héritent des clés non surchargées', () => {
    expect(textsFor('toledo').exportButton).toBe(textsFor('uranographia').exportButton)
  })

  it('les surcharges ne peuvent pas inventer de clé', () => {
    expectTypeOf<{ inconnue: string }>().not.toExtend<TextOverrides>()
    expectTypeOf<TextOverrides['start']>().toEqualTypeOf<string | undefined>()
    expectTypeOf<Texts['exportReminder']>().toBeFunction()
  })
})
