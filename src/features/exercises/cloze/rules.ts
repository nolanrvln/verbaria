// Phrase à trous : compléter la phrase d'exemple. Règles du prototype (progression.js,
// findCloze) : le mot est cherché dans sa phrase sous ses formes acceptées, sans article
// et, pour un verbe, sous toutes ses formes conjuguées (et leur dernier mot : « he
// comido » → « comido »), de la plus longue à la plus courte, entre deux frontières de
// lettres, sans tenir compte de la casse (mais des accents). La correction est celle
// d'Écrire, sans synonymes : on attend la forme de la phrase.
import type { ConjugationEngine, Word } from '../../../content/types'
import { ARTICLE } from '../normalize'
import type { BaseQuestion, ExerciseRules } from '../types'
import { gradeWrite } from '../write/rules'

export interface Cloze {
  before: string
  answer: string
  after: string
  /** Verbe : infinitif à afficher quand la forme de la phrase en diffère, sinon null. */
  base: string | null
}

export interface ClozeQuestion extends BaseQuestion, Cloze {
  kind: 'typed'
  /** Traduction française de l'exemple, comme aide. */
  translation: string
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function candidates(word: Word, conj: ConjugationEngine | null): string[] {
  const out = new Set<string>()
  for (const t of word.target) {
    out.add(t)
    out.add(t.replace(ARTICLE, ''))
  }
  const infinitive = word.target[0]
  if (word.type === 'v' && conj && infinitive) {
    for (const tense of Object.keys(conj.TENSES)) {
      for (const form of conj.conjugate(infinitive, tense) ?? []) {
        if (!form) continue
        out.add(form)
        const last = form.split(' ').pop()
        if (last) out.add(last)
      }
    }
  }
  return [...out].filter((c) => c.length >= 2).sort((a, b) => b.length - a.length)
}

// Résultat gardé par mot (la recherche conjugue le verbe à tous les temps)
const found = new WeakMap<Word, Cloze | null>()

/** Trou de la phrase d'exemple, ou null si le mot n'y est pas retrouvé. */
export function findCloze(word: Word, conj: ConjugationEngine | null): Cloze | null {
  if (!found.has(word)) found.set(word, search(word, conj))
  return found.get(word) ?? null
}

function search(word: Word, conj: ConjugationEngine | null): Cloze | null {
  if (!word.ex) return null
  for (const c of candidates(word, conj)) {
    const re = new RegExp(`(?<!\\p{L})${escape(c)}(?!\\p{L})`, 'iu')
    const m = re.exec(word.ex)
    if (!m) continue
    const answer = m[0]
    const base = word.target[0] ?? ''
    return {
      before: word.ex.slice(0, m.index),
      answer,
      after: word.ex.slice(m.index + answer.length),
      // Infinitif seulement pour un verbe conjugué (sinon il donnerait la réponse)
      base: word.type === 'v' && answer.toLowerCase() !== base.toLowerCase() ? base : null
    }
  }
  return null
}

export const cloze: ExerciseRules<ClozeQuestion> = {
  exists: (word, content) => findCloze(word, content.conj) !== null,
  build(word, { content }) {
    const c = findCloze(word, content.conj)
    if (!c) throw new Error(`Pas de phrase à trous pour ${word.id}`)
    return {
      word,
      kind: 'typed',
      ...c,
      translation: word.exFr,
      solution: c.answer,
      speakText: word.ex
    }
  },
  grade: (q, { input }) =>
    gradeWrite({ accepted: [q.answer], synonyms: [], solution: q.answer }, input)
}
