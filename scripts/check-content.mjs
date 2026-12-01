import { CONTENT, CONJ } from '../src/content/languages.js'

// Langue vérifiée : --lang=it (espagnol par défaut)
const lang = process.argv.find(a => a.startsWith('--lang='))?.slice(7) || 'es'
const { conjugate } = CONJ[lang]
const words = CONTENT[lang].load()
const ids = new Map()
let errors = 0
for (const w of words) {
  if (ids.has(w.id)) { console.log('DOUBLON', w.id, ids.get(w.id).level, '/', w.level); errors++ }
  ids.set(w.id, w)
  if (!w.type || !w.ex || !w.exFr) { console.log('INCOMPLET', w.id); errors++ }
}
const byLevel = {}, byTheme = {}
for (const w of words) {
  byLevel[w.level] = (byLevel[w.level] || 0) + 1
  byTheme[`${w.level} ${w.theme}`] = (byTheme[`${w.level} ${w.theme}`] || 0) + 1
}
console.log('Total :', words.length, byLevel)
if (process.argv.includes('-t')) console.log('Thèmes :', byTheme)

const verbs = words.filter(w => w.type === 'v')
let conj = 0
const tense = process.argv.find(a => a.startsWith('--tense='))?.slice(8) || 'presente'
const only = process.argv.find(a => a.startsWith('--level='))?.slice(8)
for (const v of verbs) {
  const f = conjugate(v.target[0], tense)
  if (f) { conj++; if (process.argv.includes('-v') && (!only || v.level === only)) console.log(v.target[0].padEnd(12), f.join(', ')) }
}
console.log(`Verbes : ${verbs.length}, conjugables : ${conj}`)
process.exit(errors ? 1 : 0)
