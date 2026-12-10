// Familier en base : éveil, renommage, état affiché et fin de séance (séance gardée,
// évolution, chromas). La lumière est toujours recalculée (D13).
import type { LangContent } from '../../content/load'
import type { Lang } from '../../content/types'
import type { VerbariaDb } from '../../db/db'
import type { Chroma, FamiliarRow, SessionKind, Stage } from '../../db/types'
import { presumedSet } from '../placement/rules'
import { observedNights, streak } from '../stats/nights'
import { cardsByWord } from '../stats/sky'
import { isPerfect, perfectChroma, streakChroma, streakGrantKey } from './chroma'
import { canEvolve, isEvolutionNear, progressOf, writtenShare, type Progress } from './evolution'
import { totalLight } from './light'
import { isAsleep } from './sleep'
import { SPECIES_OF, type Species } from './species'

/** Longueur maximale du nom. */
export const NAME_MAX = 24

const cleanName = (name: string) => name.trim().slice(0, NAME_MAX)

/** Éveil : le chroma est tiré par l'écran (montré avant de valider le nom). */
export async function awaken(
  db: VerbariaDb,
  lang: Lang,
  name: string,
  chroma: Chroma,
  now: number
) {
  const row: FamiliarRow = {
    lang,
    name: cleanName(name) || lang,
    awakenedAt: now,
    chroma,
    stage: 0,
    evolvedAt: [now, null, null, null, null]
  }
  await db.familiars.put(row)
  return row
}

/** Renomme ; un nom vide ne change rien. */
export async function rename(db: VerbariaDb, lang: Lang, name: string) {
  const clean = cleanName(name)
  if (clean) await db.familiars.update(lang, { name: clean })
}

export interface FamiliarState {
  row: FamiliarRow
  species: Species
  light: number
  asleep: boolean
  /** Vers le stade suivant ; null au dernier stade. */
  progress: Progress | null
  near: boolean
}

/** Tout ce qu'il faut pour afficher le familier de la langue ; null s'il ne s'est pas éveillé. */
export async function loadFamiliar(
  db: VerbariaDb,
  content: LangContent,
  now: number
): Promise<FamiliarState | null> {
  const lang = content.lang
  const row = await db.familiars.get(lang)
  if (!row) return null
  const species = SPECIES_OF[lang]
  const reviews = await db.reviews.where('lang').equals(lang).toArray()
  const sessions = await db.sessions.where('lang').equals(lang).count()
  const cards = await db.cards.where('lang').equals(lang).toArray()
  const profile = await db.profiles.get(lang)
  const light = totalLight(reviews, sessions, species)
  const next = progressOf(row.stage, light, 0)
  const share = next
    ? writtenShare(
        content,
        next.rule.level,
        cardsByWord(cards),
        presumedSet(profile?.placement ?? null)
      )
    : 0
  const progress = progressOf(row.stage, light, share)
  return {
    row,
    species,
    light,
    asleep: isAsleep(observedNights(reviews, lang, content.byId), now),
    progress,
    near: isEvolutionNear(progress)
  }
}

export interface FinishedSession {
  kind: SessionKind
  startedAt: number
  answers: number
  /** Réponses justes sans indice. */
  ok: number
}

export interface SessionRewards {
  /** Nouveau stade atteint (une évolution au plus), sinon null. */
  evolvedTo: Stage | null
  /** Nouveau chroma (série ou séance parfaite), sinon null. */
  chroma: Chroma | null
}

/**
 * Fin de séance, en une transaction : la séance est gardée, puis le familier évolue
 * d'un stade au plus (le suivant attend la prochaine séance) et le chroma peut monter.
 */
export async function finishSession(
  db: VerbariaDb,
  content: LangContent,
  session: FinishedSession,
  now: number,
  rng: () => number
): Promise<SessionRewards> {
  const lang = content.lang
  const rewards: SessionRewards = { evolvedTo: null, chroma: null }
  const tables = [db.sessions, db.familiars, db.grants, db.reviews, db.cards, db.profiles]
  await db.transaction('rw', tables, async () => {
    await db.sessions.add({ lang, endedAt: now, ...session })
    const state = await loadFamiliar(db, content, now)
    if (!state) return
    const row = { ...state.row, evolvedAt: [...state.row.evolvedAt] }
    if (canEvolve(state.progress)) {
      row.stage = state.progress.stage
      row.evolvedAt[row.stage] = now
      rewards.evolvedTo = row.stage
    }
    const reviews = await db.reviews.where('lang').equals(lang).toArray()
    const days = streak(observedNights(reviews, lang, content.byId), now)
    const key = streakGrantKey(lang)
    const fromStreak = streakChroma(row.chroma, days)
    if (fromStreak !== null && !(await db.grants.get(key))) {
      row.chroma = fromStreak
      rewards.chroma = fromStreak
      await db.grants.add({ key, at: now })
    }
    const fromPerfect = isPerfect(session.answers, session.ok)
      ? perfectChroma(row.chroma, rng)
      : null
    if (fromPerfect !== null) {
      row.chroma = fromPerfect
      rewards.chroma = fromPerfect
    }
    await db.familiars.put(row)
  })
  return rewards
}
