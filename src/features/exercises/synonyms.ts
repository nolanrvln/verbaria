// R4 : deux mots qui partagent une traduction française sont des synonymes.
// En Écrire, l'un est accepté pour l'autre ; en Reconnaître, ils ne sont jamais proposés ensemble.
import type { Word } from '../../content/types'
import type { LangContent } from '../../content/load'
import { normalize } from './normalize'

export const nativeKeys = (word: Word): string[] => word.native.map(normalize)

export const shareTranslation = (a: Word, b: Word): boolean => {
  const keys = new Set(nativeKeys(a))
  return nativeKeys(b).some((k) => keys.has(k))
}

const index = new WeakMap<LangContent, Map<string, Word[]>>()

function byNative(content: LangContent): Map<string, Word[]> {
  let map = index.get(content)
  if (!map) {
    map = new Map()
    for (const w of content.words) {
      for (const k of new Set(nativeKeys(w))) {
        const list = map.get(k)
        if (list) list.push(w)
        else map.set(k, [w])
      }
    }
    index.set(content, map)
  }
  return map
}

/** Autres mots du contenu qui ont une traduction en commun avec `word`. */
export function synonymsOf(word: Word, content: LangContent): Word[] {
  const map = byNative(content)
  const out = new Map<string, Word>()
  for (const k of nativeKeys(word)) {
    for (const w of map.get(k) ?? []) if (w.id !== word.id) out.set(w.id, w)
  }
  return [...out.values()]
}
