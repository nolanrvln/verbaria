// Conseils de la Nuit : un seul à la fois, le premier d'une liste ordonnée de règles.
// Ajouter une règle = l'insérer à son rang, sans toucher aux autres.
import type { Placement } from '../../db/types'
import { dayKey } from '../srs/day'

export interface TipContext {
  /** Origine du placement de la langue (null : aucun placement). */
  placement: Placement['source'] | null
  /** Mots commencés (au moins une carte). */
  started: number
  comets: number
  /** Les deux conditions du stade suivant du familier sont à 90 % ou plus. */
  evolutionNear: boolean
  /** Aucune voix de synthèse pour la langue sur cet appareil. */
  noVoice: boolean
}

export type TipId = 'placement' | 'comets' | 'evolution' | 'no-voice'

interface TipRule {
  id: TipId
  applies: (ctx: TipContext) => boolean
}

/** Mots commencés sous lesquels on conseille le test de niveau après « Je débute ». */
export const PLACEMENT_TIP_MAX_STARTED = 20
/** Comètes à partir desquelles on conseille de les capturer. */
export const COMETS_TIP_MIN = 3

export const TIP_RULES: readonly TipRule[] = [
  // 1. Un accessoire vient d'être offert (V2).
  {
    id: 'placement',
    applies: (c) => c.placement !== 'test' && c.started < PLACEMENT_TIP_MAX_STARTED
  },
  { id: 'comets', applies: (c) => c.comets >= COMETS_TIP_MIN },
  // 4. Il ne manque qu'une nuit pour l'éclipse de la semaine (V2).
  { id: 'evolution', applies: (c) => c.evolutionNear },
  { id: 'no-voice', applies: (c) => c.noVoice }
]

/** Conseils écartés : nuit d'observation (AAAA-MM-JJ) où chacun l'a été. */
export type Dismissed = Partial<Record<TipId, string>>

/** Le conseil à montrer, ou null. Un conseil écarté revient le lendemain (4 h). */
export function pickTip(ctx: TipContext, dismissed: Dismissed, now: number): TipId | null {
  const today = dayKey(now)
  return TIP_RULES.find((r) => dismissed[r.id] !== today && r.applies(ctx))?.id ?? null
}
