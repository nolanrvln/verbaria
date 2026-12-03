// Conjugaison : une seule carte par verbe que le moteur sait conjuguer. À chaque question,
// le temps et la personne sont tirés au sort parmi les temps ouverts au niveau de référence
// (règle du prototype : le plus haut entre le niveau du mot et celui de l'élève). Correction :
// juste, accent oublié ou faux ; le pronom réfléchi fait partie de la réponse.
import { LEVELS, type ConjugationEngine, type Level, type Word } from '../../../content/types'
import { check } from '../normalize'
import type { BaseQuestion, ExerciseRules } from '../types'

export interface ConjugationQuestion extends BaseQuestion {
  kind: 'typed'
  infinitive: string
  translation: string
  person: string
  tense: string
  /** Nom du temps en français. */
  tenseName: string
}

const infinitiveOf = (word: Word) => word.target[0] ?? ''

export const referenceLevel = (word: Level, learner: Level): Level =>
  LEVELS[Math.max(LEVELS.indexOf(word), LEVELS.indexOf(learner))] ?? word

/** Temps ouverts au niveau que le moteur sait former pour ce verbe. */
export function openTenses(conj: ConjugationEngine, infinitive: string, level: Level): string[] {
  return conj.tensesUpTo(level).filter((t) => conj.conjugate(infinitive, t) !== null)
}

const pick = <T>(list: readonly T[], rng: () => number): T | undefined =>
  list[Math.floor(rng() * list.length)]

export const conjugation: ExerciseRules<ConjugationQuestion> = {
  exists: (word, { conj }) =>
    word.type === 'v' && conj !== null && conj.conjugate(infinitiveOf(word), 'presente') !== null,
  build(word, { content, rng, learnerLevel }) {
    const conj = content.conj
    if (!conj) throw new Error(`Pas de moteur de conjugaison pour ${word.lang}`)
    const infinitive = infinitiveOf(word)
    const level = referenceLevel(word.level, learnerLevel)
    const tense = pick(openTenses(conj, infinitive, level), rng) ?? 'presente'
    const forms = conj.conjugate(infinitive, tense) ?? []
    // Personnes que le temps possède (pas de « yo » à l'impératif)
    const persons = forms.flatMap((f, i) => (f ? [i] : []))
    const i = pick(persons, rng) ?? 0
    const form = forms[i] ?? ''
    return {
      word,
      kind: 'typed',
      infinitive,
      translation: word.native.join(' / '),
      person: conj.PERSONS[i] ?? '',
      tense,
      tenseName: conj.TENSES[tense] ?? tense,
      solution: form,
      speakText: form
    }
  },
  grade(q, { input }) {
    const verdict = check(input, [q.solution])
    // Seuls comptent juste, accent oublié et faux (un pronom manquant n'est pas un article)
    return { verdict: verdict === 'ok' || verdict === 'accent' ? verdict : 'wrong', expected: null }
  }
}
