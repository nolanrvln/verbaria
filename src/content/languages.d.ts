import type { ConjugationEngine, Lang, Word } from './types'

export const CONTENT: Record<Lang, { load: () => Word[]; version: string }>
export const CONJ: Record<Lang, ConjugationEngine>
export function conj(lang: Lang): ConjugationEngine
export function langOf(wordId: string | null | undefined): string | null
