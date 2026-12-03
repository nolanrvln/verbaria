// Données du Registre pour une langue (requêtes regroupées ici, pas dans les composants).
import { loadContent } from '../../content/load'
import type { Lang } from '../../content/types'
import type { VerbariaDb } from '../../db/db'
import { startRankOf } from '../placement/rules'
import { daily, funnel, summary, type DayCount, type Funnel, type Summary } from './register'

export interface RegisterData {
  summary: Summary
  days: DayCount[]
  funnel: Funnel
}

export async function loadRegister(db: VerbariaDb, lang: Lang, now: number): Promise<RegisterData> {
  const content = await loadContent(lang)
  const [reviews, cards, profile] = await Promise.all([
    db.reviews.where('lang').equals(lang).toArray(),
    db.cards.where('lang').equals(lang).toArray(),
    db.profiles.get(lang)
  ])
  return {
    summary: summary(reviews, cards, now),
    days: daily(reviews, now),
    funnel: funnel(content, cards, startRankOf(profile?.placement ?? null, content.words))
  }
}
