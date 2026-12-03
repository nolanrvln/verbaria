// Conseils écartés, par langue, le temps de la session de l'appli (rien dans la base).
import type { Lang } from '../../content/types'
import { dayKey } from '../srs/day'
import type { Dismissed, TipId } from './tips'

const state = $state<Partial<Record<Lang, Dismissed>>>({})

export const dismissedTips = (lang: Lang): Dismissed => state[lang] ?? {}

export function dismissTip(lang: Lang, tip: TipId, now: number) {
  state[lang] = { ...state[lang], [tip]: dayKey(now) }
}
