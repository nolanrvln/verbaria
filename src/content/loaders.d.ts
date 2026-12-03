import type { ConjugationEngine, Lang, Word } from './types'

export const LOADERS: Record<
  Lang,
  () => Promise<{ words: Word[]; version: string; conj: ConjugationEngine }>
>
