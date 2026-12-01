import { parseDeck } from '../parse.js'
import base from './a1-base.js'
import persone from './a1-persone.js'
import vita from './a1-vita.js'
import vita2 from './a2-vita.js'
import societa2 from './a2-societa.js'
import cultura2 from './a2-cultura.js'
import mondo3 from './b1-mondo.js'
import vita3 from './b1-vita.js'
import lingua3 from './b1-lingua.js'
import dibattito4 from './b2-dibattito.js'
import societa4 from './b2-societa.js'
import espressioni4 from './b2-espressioni.js'
import discorso5 from './c1-discorso.js'
import italia5 from './c1-italia.js'
import cultura5 from './c1-cultura.js'

// Ordre = priorité d'apprentissage
const decks = [
  [base, 'A1'], [persone, 'A1'], [vita, 'A1'],
  [vita2, 'A2'], [societa2, 'A2'], [cultura2, 'A2'],
  [mondo3, 'B1'], [vita3, 'B1'], [lingua3, 'B1'],
  [dibattito4, 'B2'], [societa4, 'B2'], [espressioni4, 'B2'],
  [discorso5, 'C1'], [italia5, 'C1'], [cultura5, 'C1']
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
  for (const [text, level] of decks) all.push(...parseDeck(text, { lang: 'it', level, startRank: all.length }))
  return all
}
