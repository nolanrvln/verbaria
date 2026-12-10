// Déroulé d'une séance : fiche des mots nouveaux, question, retour, carte ratée remise
// en file, bilan. L'horloge, le tirage et l'enregistrement sont injectés (testables).
import type { Exercise, Rating, Verdict } from '../../db/types'
import type { LangContent } from '../../content/load'
import type { Level } from '../../content/types'
import { rulesFor } from '../exercises/catalog'
import type { BaseQuestion, Correction, Submission } from '../exercises/types'
import { rate } from '../srs/rating'
import { requeuePosition } from '../srs/queue'
import type { AnswerRecord, Saved, SessionItem } from './store'

export type Phase = 'intro' | 'ask' | 'feedback' | 'done'

export interface RunDeps {
  content: LangContent
  rng: () => number
  clock: () => number
  save: (item: SessionItem, answer: AnswerRecord, now: number) => Promise<Saved>
  /** Voix disponible pour la langue, lue à chaque question (par défaut : oui). */
  hasVoice?: () => boolean
  /** Niveau de l'élève (Conjugaison) ; A1 par défaut. */
  learnerLevel?: Level
  /** Lumière gagnée par une réponse (familier) ; 0 par défaut. */
  lightOf?: (answer: {
    verdict: Verdict
    hint: Submission['hint']
    exercise: Exercise
    presented: Exercise | null
  }) => number
}

export interface Outcome {
  correction: Correction
  hint: Submission['hint']
  rating: Rating
  unlocked: Exercise[]
  /** Lumière gagnée par cette réponse. */
  light: number
}

export interface Tally {
  answers: number
  ok: number
  close: number
  wrong: number
  newWords: number
  unlocked: number
  /** Lumière gagnée par les réponses (sans le bonus de séance terminée). */
  light: number
}

/** Résultat affiché par un point : juste, presque (accent, article, indice) ou faux. */
export type Dot = 'ok' | 'close' | 'wrong' | null

export const dotOf = (verdict: Verdict, hint: number): Exclude<Dot, null> =>
  verdict === 'wrong' ? 'wrong' : verdict === 'ok' && hint === 0 ? 'ok' : 'close'

export class SessionRun {
  queue = $state<SessionItem[]>([])
  dots = $state<Dot[]>([])
  index = $state(0)
  phase = $state<Phase>('intro')
  question = $state<BaseQuestion | null>(null)
  outcome = $state<Outcome | null>(null)
  tally = $state<Tally>({
    answers: 0,
    ok: 0,
    close: 0,
    wrong: 0,
    newWords: 0,
    unlocked: 0,
    light: 0
  })
  busy = $state(false)
  #askedAt = 0
  /** Mots dont la fiche a été vue (pas besoin de réactivité). */
  #introduced: string[] = []

  constructor(
    items: SessionItem[],
    private deps: RunDeps
  ) {
    this.queue = items
    this.dots = items.map(() => null)
    this.#prepare()
  }

  get item(): SessionItem | undefined {
    return this.queue[this.index]
  }

  #prepare() {
    const item = this.item
    this.outcome = null
    this.question = null
    if (!item) {
      this.phase = 'done'
      return
    }
    if (item.isNew && !this.#introduced.includes(item.word.id)) {
      this.phase = 'intro'
      return
    }
    const rules = rulesFor(item.card.exercise)
    if (!rules) {
      // Exercice pas encore programmé : on passe (ne devrait pas arriver en J1)
      this.index++
      this.#prepare()
      return
    }
    this.question = rules.build(item.word, {
      content: this.deps.content,
      rng: this.deps.rng,
      hasVoice: this.deps.hasVoice?.() ?? true,
      learnerLevel: this.deps.learnerLevel ?? 'A1'
    })
    this.phase = 'ask'
    this.#askedAt = this.deps.clock()
  }

  /** Repart le chronomètre (Dictée : à la fin de la lecture). */
  startTimer() {
    if (this.phase === 'ask' && !this.busy) this.#askedAt = this.deps.clock()
  }

  /** Fin de la fiche d'un mot nouveau. */
  understood() {
    const item = this.item
    if (this.phase !== 'intro' || !item) return
    this.#introduced.push(item.word.id)
    this.tally.newWords++
    this.#prepare()
  }

  async submit(submission: Submission) {
    const item = this.item
    const question = this.question
    const rules = item && rulesFor(item.card.exercise)
    if (this.phase !== 'ask' || this.busy || !item || !question || !rules) return
    if (question.kind === 'typed' && !submission.input.trim()) return
    this.busy = true
    const now = this.deps.clock()
    const durationMs = now - this.#askedAt
    const correction = rules.grade(question, submission)
    const rating = rate({
      verdict: correction.verdict,
      hint: submission.hint,
      durationMs,
      kind: question.kind,
      expectedLength: question.solution.length
    })
    try {
      const saved = await this.deps.save(
        item,
        {
          correction,
          hint: submission.hint,
          rating,
          durationMs,
          presented: question.presented ?? null,
          selfRated: submission.selfVerdict !== undefined
        },
        now
      )
      const dot = dotOf(correction.verdict, submission.hint)
      this.dots[this.index] = dot
      this.tally.answers++
      this.tally[dot]++
      const light =
        this.deps.lightOf?.({
          verdict: correction.verdict,
          hint: submission.hint,
          exercise: item.card.exercise,
          presented: question.presented ?? null
        }) ?? 0
      this.tally.unlocked += saved.unlocked.length
      this.tally.light += light
      this.outcome = { correction, hint: submission.hint, rating, unlocked: saved.unlocked, light }
      this.phase = 'feedback'
      if (saved.again) {
        const pos = requeuePosition(this.index, this.queue.length, this.deps.rng)
        this.queue.splice(pos, 0, { word: item.word, card: saved.card, isNew: false })
        this.dots.splice(pos, 0, null)
      }
    } finally {
      this.busy = false
    }
  }

  next() {
    if (this.phase !== 'feedback') return
    this.index++
    this.#prepare()
  }
}
