// Comparaison d'une réponse tapée aux réponses acceptées, reprise telle quelle du prototype
// (scheduler.js : normalize, strip, ARTICLE, check).
import type { Verdict } from '../../db/types'

/** Retire les accents et le tilde (ñ → n). */
export const strip = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '')

/** Minuscules, ponctuation remplacée par des espaces, espaces réduits. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[¿?¡!.,;:«»"()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Articles espagnols et italiens (« l'acqua » : article collé par l'apostrophe). */
export const ARTICLE =
  /^((el|la|los|las|un|una|unos|unas|il|lo|i|gli|le|uno|dei|degli|delle) |(l|un)['’])/

const RANK: Record<Verdict, number> = { ok: 3, accent: 2, article: 1, close: 1, wrong: 0 }

/** Le meilleur des deux verdicts. */
export const better = (a: Verdict, b: Verdict): Verdict => (RANK[b] > RANK[a] ? b : a)

/** Verdict d'une réponse face aux réponses acceptées (séparées sur « / » par parse.js). */
export function check(answer: string, accepted: readonly string[]): Verdict {
  const a = normalize(answer)
  if (!a) return 'wrong'
  let best: Verdict = 'wrong'
  for (const raw of accepted) {
    const e = normalize(raw)
    if (a === e) return 'ok'
    if (strip(a) === strip(e)) best = 'accent'
    else if (
      best === 'wrong' &&
      ARTICLE.test(e) &&
      strip(a.replace(ARTICLE, '')) === strip(e.replace(ARTICLE, ''))
    )
      best = 'article'
  }
  return best
}
