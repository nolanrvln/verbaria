// Lien entre le domaine (fonctions pures) et la base : profil, préparation de la séance,
// enregistrement d'une réponse avec déblocage.
import type { VerbariaDb } from '../../db/db'
import type { CardRow, Edition, Exercise, Hint, ProfileRow, Rating } from '../../db/types'
import type { LangContent } from '../../content/load'
import type { Lang, Word } from '../../content/types'
import { wordExercises } from '../exercises/catalog'
import type { Correction } from '../exercises/types'
import { EX } from '../srs/exercises'
import { AGAIN_WITHIN_MS, DEFAULT_PREFS, estimateMinutes, planSession } from '../srs/queue'
import { newCard, review } from '../srs/scheduler'
import { exercisesToUnlock, UNLOCK_DELAY_MS } from '../srs/unlock'

export const EDITION: Record<Lang, Edition> = { es: 'toledo', it: 'sidereus' }

export const getProfile = async (db: VerbariaDb, lang: Lang) =>
  (await db.profiles.get(lang)) ?? null

/** « Je débute » : profil créé au niveau A1, sans test de niveau. */
export async function startAsBeginner(db: VerbariaDb, lang: Lang, now: number) {
  const profile: ProfileRow = {
    lang,
    edition: EDITION[lang],
    placement: { level: 'A1', testedAt: now, startRank: 0 },
    prefs: { ...DEFAULT_PREFS }
  }
  await db.profiles.put(profile)
  return profile
}

export async function setActiveLang(db: VerbariaDb, lang: Lang) {
  await db.settings.update('global', { activeLang: lang })
}

/** Mots dans l'ordre d'apprentissage, à partir du niveau de départ. */
export function learningOrder(content: LangContent, profile: ProfileRow): Word[] {
  const level = profile.placement?.level ?? 'A1'
  const start = content.words.findIndex((w) => w.level === level)
  return content.words.slice(Math.max(0, start))
}

export interface SessionItem {
  word: Word
  card: CardRow
  isNew: boolean
}

export interface Prepared {
  items: SessionItem[]
  reviews: number
  fresh: number
  minutes: number
}

/** Révisions dues (mots connus du contenu), puis mots nouveaux avec leur carte Reconnaître. */
export async function prepareSession(
  db: VerbariaDb,
  content: LangContent,
  profile: ProfileRow,
  now: number
): Promise<Prepared> {
  const cards = await db.cards.where('lang').equals(content.lang).toArray()
  const known = cards.filter((c) => content.byId.has(c.wordId))
  const order = learningOrder(content, profile).map((w) => w.id)
  const plan = planSession({ cards: known, order, prefs: profile.prefs, now })
  const items: SessionItem[] = []
  for (const card of plan.reviews) {
    const word = content.byId.get(card.wordId)
    if (word) items.push({ word, card, isNew: false })
  }
  for (const id of plan.fresh) {
    const word = content.byId.get(id)
    if (word) items.push({ word, card: newCard(id, EX.recognize, content.lang, now), isNew: true })
  }
  return {
    items,
    reviews: plan.reviews.length,
    fresh: plan.fresh.length,
    minutes: estimateMinutes(plan.reviews.length, plan.fresh.length)
  }
}

export interface AnswerRecord {
  correction: Correction
  hint: Hint
  rating: Rating
  durationMs: number
  /** Exercice réellement posé quand il diffère de la carte. */
  presented?: Exercise | null
  selfRated?: boolean
}

export interface Saved {
  card: CardRow
  /** La carte revient pendant la séance (étape courte). */
  again: boolean
  unlocked: Exercise[]
}

/** Applique la note, garde la réponse dans `reviews` et crée les cartes débloquées. */
export async function recordAnswer(
  db: VerbariaDb,
  content: LangContent,
  item: SessionItem,
  answer: AnswerRecord,
  now: number
): Promise<Saved> {
  const card = review(item.card, answer.rating, now)
  const unlocked: Exercise[] = []
  await db.transaction('rw', db.cards, db.reviews, async () => {
    await db.cards.put(card)
    await db.reviews.add({
      wordId: card.wordId,
      exercise: card.exercise,
      lang: card.lang,
      at: now,
      verdict: answer.correction.verdict,
      hint: answer.hint,
      rating: answer.rating,
      durationMs: Math.round(answer.durationMs),
      expected: answer.correction.expected,
      presented: answer.presented ?? null,
      selfRated: answer.selfRated ?? false
    })
    const all = await db.cards.where('wordId').equals(card.wordId).toArray()
    for (const ex of exercisesToUnlock(all, wordExercises(item.word, content))) {
      await db.cards.put({
        ...newCard(card.wordId, ex, card.lang, now),
        due: now + UNLOCK_DELAY_MS
      })
      unlocked.push(ex)
    }
  })
  return { card, again: card.due - now < AGAIN_WITHIN_MS, unlocked }
}
