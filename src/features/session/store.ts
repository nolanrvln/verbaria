// Lien entre le domaine (fonctions pures) et la base : profil, préparation de la séance,
// enregistrement d'une réponse avec déblocage.
import type { VerbariaDb } from '../../db/db'
import type {
  CardRow,
  Edition,
  Exercise,
  Hint,
  Placement,
  ProfileRow,
  Rating
} from '../../db/types'
import type { LangContent } from '../../content/load'
import { LEVELS, type Lang, type Level, type Word } from '../../content/types'
import { wordExercises } from '../exercises/catalog'
import type { Correction } from '../exercises/types'
import { presumedSet } from '../placement/rules'
import { EX } from '../srs/exercises'
import { planComets } from '../srs/focus'
import { isComet } from '../srs/mastery'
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
    placement: {
      level: 'A1',
      testedAt: now,
      startRank: null,
      startWordId: null,
      presumedKnown: [],
      source: 'beginner'
    },
    prefs: { ...DEFAULT_PREFS }
  }
  await db.profiles.put(profile)
  return profile
}

export async function setActiveLang(db: VerbariaDb, lang: Lang) {
  await db.settings.update('global', { activeLang: lang })
}

/**
 * Mots dans l'ordre du contenu, sans les présumés connus (D11) : jamais proposés comme
 * nouveaux. Un mot ajouté plus tard avant l'ancien point de départ n'a jamais été testé :
 * il est proposé.
 */
export function learningOrder(content: LangContent, profile: ProfileRow): Word[] {
  const presumed = presumedSet(profile.placement)
  return content.words.filter((w) => !presumed.has(w.id))
}

/** Séance du jour, ou séance qui ne travaille que les comètes. */
export type SessionMode = 'daily' | 'comets'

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
  /** Niveau de l'élève : plus haut niveau où il a une carte Reconnaître (règle du prototype). */
  learnerLevel: Level
}

export function learnerLevelOf(cards: readonly CardRow[], content: LangContent): Level {
  let best = 0
  for (const c of cards) {
    if (c.exercise !== EX.recognize) continue
    const level = content.byId.get(c.wordId)?.level
    if (level) best = Math.max(best, LEVELS.indexOf(level))
  }
  return LEVELS[best] ?? 'A1'
}

/** Révisions dues (mots connus du contenu), puis mots nouveaux avec leur carte Reconnaître. */
export async function prepareSession(
  db: VerbariaDb,
  content: LangContent,
  profile: ProfileRow,
  now: number,
  mode: SessionMode = 'daily'
): Promise<Prepared> {
  const cards = await db.cards.where('lang').equals(content.lang).toArray()
  const known = cards.filter((c) => content.byId.has(c.wordId))
  const order = learningOrder(content, profile).map((w) => w.id)
  const plan =
    mode === 'comets'
      ? planComets(known, profile.prefs)
      : planSession({ cards: known, order, prefs: profile.prefs, now })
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
    minutes: estimateMinutes(plan.reviews.length, plan.fresh.length),
    learnerLevel: learnerLevelOf(known, content)
  }
}

/** Nombre de comètes de la langue (mots connus du contenu). */
export async function countComets(db: VerbariaDb, content: LangContent): Promise<number> {
  const cards = await db.cards.where('lang').equals(content.lang).toArray()
  return cards.filter((c) => content.byId.has(c.wordId) && isComet(c)).length
}

/** Test de niveau (refait ou non) : remplace le placement, ne supprime aucune carte. */
export async function savePlacement(
  db: VerbariaDb,
  lang: Lang,
  placement: Placement
): Promise<ProfileRow> {
  const current = await getProfile(db, lang)
  const profile: ProfileRow = current
    ? { ...current, placement }
    : { lang, edition: EDITION[lang], placement, prefs: { ...DEFAULT_PREFS } }
  await db.profiles.put(profile)
  return profile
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
