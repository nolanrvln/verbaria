import { parseDeck } from '../parse.js'
import base from './a1-base.js'
import personas from './a1-personas.js'
import vida from './a1-vida.js'
import tiempo from './a1-tiempo.js'
import viajes from './a2-viajes.js'
import vidaA2 from './a2-vida.js'
import cultura from './a2-cultura.js'
import sociedad from './a2-sociedad.js'
import expresion from './a2-expresion.js'
import b1Mundo from './b1-mundo.js'
import b1Vida from './b1-vida.js'
import b1Lengua from './b1-lengua.js'
import b2Debate from './b2-debate.js'
import b2Sociedad from './b2-sociedad.js'
import b2Expresiones from './b2-expresiones.js'
import c1Discurso from './c1-discurso.js'
import c1Espana from './c1-espana.js'
import c1Cultura from './c1-cultura.js'

// Ordre = priorité d'apprentissage
const decks = [
  [base, 'A1'], [personas, 'A1'], [vida, 'A1'], [tiempo, 'A1'],
  [cultura, 'A2'], [viajes, 'A2'], [vidaA2, 'A2'], [sociedad, 'A2'], [expresion, 'A2'],
  [b1Lengua, 'B1'], [b1Vida, 'B1'], [b1Mundo, 'B1'],
  [b2Debate, 'B2'], [b2Expresiones, 'B2'], [b2Sociedad, 'B2'],
  [c1Discurso, 'C1'], [c1Espana, 'C1'], [c1Cultura, 'C1']
]

// Empreinte du contenu : toute modification d'un fichier recharge les mots (la progression est conservée)
function hash(str) {
  let h = 5381
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}
export const CONTENT_VERSION = hash(decks.map(([t, l]) => l + t).join('|'))

export function loadWords() {
  const all = []
  for (const [text, level] of decks) all.push(...parseDeck(text, { lang: 'es', level, startRank: all.length }))
  return all
}
export const loadSpanish = loadWords
