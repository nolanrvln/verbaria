import { describe, expect, it } from 'vitest'
import { chunks, cleanText, words } from '../../src/features/tts/text'
import {
  isNatural,
  pickVoice,
  rankVoices,
  score,
  type VoiceLike
} from '../../src/features/tts/voice'

describe('voix : nettoyage du texte', () => {
  it.each([
    ['buenos días (por la mañana)', 'buenos días'],
    ['el/la estudiante', 'el estudiante'],
    ['tú / usted', 'tú'],
    ['più ... di', 'più, di'],
    ['¿te importa si…?', '¿te importa si?'],
    ['Hola  ,  Ana [fam.]', 'Hola, Ana'],
    ['Un café, por favor.', 'Un café, por favor.'],
    ['', '']
  ])('%s → %s', (input, out) => expect(cleanText(input)).toBe(out))
})

describe('voix : découpe et mots', () => {
  it('découpe les textes longs sans rien perdre', () => {
    expect(chunks('Hola.')).toHaveLength(1)
    const long =
      'Ayer fuimos al mercado de la plaza mayor, compramos fruta, pan y queso, y luego paseamos por el parque. ' +
      'Por la tarde, cuando hacía menos calor, visitamos el museo de la ciudad y tomamos un café en una terraza muy tranquila.'
    const parts = chunks(long, 80)
    expect(parts.length).toBeGreaterThanOrEqual(2)
    expect(parts.every((p) => p.length <= 80)).toBe(true)
    expect(parts.join(' ').replace(/\s+/g, ' ')).toBe(cleanText(long))
  })
  it('mot à mot', () => {
    expect(words('¡Hola, Ana! ¿Qué tal?')).toHaveLength(4)
    expect(words('più ... di').join(' ')).toBe('più, di')
  })
})

describe('voix : choix', () => {
  const v = (name: string, lang: string, localService = true): VoiceLike => ({
    name,
    lang,
    localService
  })
  const list = [
    v('eSpeak Spanish', 'es-ES'),
    v('Microsoft Pablo', 'es-ES'),
    v('Microsoft Elvira Online (Natural)', 'es-ES', false),
    v('Google español de Estados Unidos', 'es-US', false),
    v('Google italiano', 'it-IT', false)
  ]
  it('la voix naturelle d’Espagne passe devant', () => {
    expect(pickVoice(list, 'es-ES')?.name).toBe('Microsoft Elvira Online (Natural)')
    expect(pickVoice(list, 'it-IT')?.name).toBe('Google italiano')
  })
  it('préférence de l’élève, code Android, absence de voix', () => {
    expect(pickVoice(list, 'es-ES', 'Microsoft Pablo')?.name).toBe('Microsoft Pablo')
    expect(score(v('es_ES', 'es_ES'), 'es-ES')).toBeGreaterThanOrEqual(100)
    expect(pickVoice(list.slice(0, 2), 'it-IT')).toBeNull()
  })
})

describe('voix proposées dans les réglages', () => {
  it('classe les voix de la langue, naturelles en tête', () => {
    const voices = [
      { name: 'eSpeak Spanish', lang: 'es-ES', localService: true },
      { name: 'Google español', lang: 'es-ES', localService: false },
      { name: 'Microsoft Elvira Online (Natural)', lang: 'es-ES', localService: false },
      { name: 'Alice', lang: 'it-IT', localService: true }
    ]
    expect(rankVoices(voices, 'es-ES').map((v) => v.name)).toEqual([
      'Microsoft Elvira Online (Natural)',
      'Google español',
      'eSpeak Spanish'
    ])
    expect(voices.filter(isNatural).map((v) => v.name)).toEqual([
      'Microsoft Elvira Online (Natural)'
    ])
  })
})
