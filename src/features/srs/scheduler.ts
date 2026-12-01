// Enveloppe autour de ts-fsrs : conversion entre la ligne stockée et la carte FSRS.
import { createEmptyCard, fsrs, generatorParameters, type Card, type Grade } from 'ts-fsrs'
import type { CardRow, Exercise, FsrsState, Rating } from '../../db/types'
import type { Lang, WordId } from '../../content/types'

export const SRS = {
  /** Probabilité visée de se souvenir au moment de la révision. */
  retention: 0.9,
  /** Intervalle maximal, en jours. */
  maxInterval: 365
} as const

const engine = fsrs(
  generatorParameters({
    request_retention: SRS.retention,
    maximum_interval: SRS.maxInterval,
    // Évite que des mots appris ensemble reviennent tous le même jour
    enable_fuzz: true,
    // Étapes courtes (1 min, 10 min) pour les mots nouveaux et les oublis
    enable_short_term: true
  })
)

export function newCard(wordId: WordId, exercise: Exercise, lang: Lang, now: number): CardRow {
  return { ...fromFsrs(createEmptyCard(new Date(now))), wordId, exercise, lang, createdAt: now }
}

function toFsrs(row: CardRow): Card {
  const card: Card = {
    due: new Date(row.due),
    stability: row.stability,
    difficulty: row.difficulty,
    scheduled_days: row.scheduledDays,
    learning_steps: row.learningSteps,
    reps: row.reps,
    lapses: row.lapses,
    state: row.state
  }
  if (row.lastReview !== null) card.last_review = new Date(row.lastReview)
  return card
}

function fromFsrs(card: Card): Omit<CardRow, 'wordId' | 'exercise' | 'lang' | 'createdAt'> {
  return {
    due: card.due.getTime(),
    stability: card.stability,
    difficulty: card.difficulty,
    scheduledDays: card.scheduled_days,
    learningSteps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state as FsrsState,
    lastReview: card.last_review ? card.last_review.getTime() : null
  }
}

/** Applique une note à une carte et renvoie la carte mise à jour. */
export function review(row: CardRow, rating: Rating, now: number): CardRow {
  const { card } = engine.next(toFsrs(row), new Date(now), rating as Grade)
  return { ...row, ...fromFsrs(card) }
}
