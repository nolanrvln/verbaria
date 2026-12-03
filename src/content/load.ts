// Contenu d'une langue, chargé au besoin puis gardé en mémoire avec ses index.
import { LOADERS } from './loaders'
import type { ConjugationEngine, Lang, Word, WordId } from './types'

export interface LangContent {
  lang: Lang
  version: string
  /** Mots dans l'ordre d'apprentissage (fréquence). */
  words: readonly Word[]
  byId: ReadonlyMap<WordId, Word>
  byTheme: ReadonlyMap<string, readonly Word[]>
  /** Moteur de conjugaison de la langue (null : aucun). */
  conj: ConjugationEngine | null
}

export function indexContent(
  lang: Lang,
  words: readonly Word[],
  version = '',
  conj: ConjugationEngine | null = null
): LangContent {
  const byTheme = new Map<string, Word[]>()
  for (const w of words) {
    const list = byTheme.get(w.theme)
    if (list) list.push(w)
    else byTheme.set(w.theme, [w])
  }
  return { lang, version, words, byId: new Map(words.map((w) => [w.id, w])), byTheme, conj }
}

const cache = new Map<Lang, Promise<LangContent>>()

export function loadContent(lang: Lang): Promise<LangContent> {
  let pending = cache.get(lang)
  if (!pending) {
    pending = LOADERS[lang]().then(({ words, version, conj }) =>
      indexContent(lang, words, version, conj)
    )
    pending.catch(() => cache.delete(lang))
    cache.set(lang, pending)
  }
  return pending
}
