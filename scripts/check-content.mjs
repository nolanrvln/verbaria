import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { checkLock, readLock } from './ids-lock.mjs'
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

// R4 : paires de synonymes (même traduction française). Seules les paires de
// scripts/synonymes-admis.json sont permises : toute autre est un homographe à préciser.
// Même normalisation que src/features/exercises/normalize.ts.
const norm = s => s.toLowerCase().replace(/[¿?¡!.,;:«»"()]/g, " ").replace(/\s+/g, " ").trim()
const admittedFile = JSON.parse(readFileSync(new URL('./synonymes-admis.json', import.meta.url), 'utf8'))
const admitted = new Set((admittedFile[lang] ?? []).map(p => [...p].sort().join(' / ')))
const byNative = new Map()
for (const w of words) for (const k of new Set(w.native.map(norm))) byNative.set(k, [...(byNative.get(k) ?? []), w])
let pairs = 0
for (const [fr, list] of byNative) {
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) {
      pairs++
      const pair = [list[i].target[0], list[j].target[0]].sort().join(' / ')
      const ok = admitted.has(pair)
      if (!ok) errors++
      if (!ok || process.argv.includes('-s')) console.log(`${ok ? 'Synonymes admis' : 'ERREUR synonymes non admis'} « ${fr} » : ${list[i].target[0]} (${list[i].level}) / ${list[j].target[0]} (${list[j].level})`)
    }
}
console.log(`Paires de synonymes (R4) : ${pairs}`)

// D15 : identités figées. Le verrou précédent (dernier commit) sert à vérifier qu'il ne fait que grandir ;
// la vraie barrière est le verify d'avant commit (après commit, en CI, le verrou est comparé à lui-même).
let previous = null
try { previous = JSON.parse(execFileSync('git', ['show', 'HEAD:scripts/identifiants-verrou.json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })) } catch { /* pas de verrou précédent */ }
const lockErrors = checkLock(readLock(), lang, words, previous)
for (const e of lockErrors) console.log('ERREUR verrou', e)
errors += lockErrors.length
console.log(`Identités verrouillées : ${readLock().ids[lang]?.length ?? 0}`)
process.exit(errors ? 1 : 0)
