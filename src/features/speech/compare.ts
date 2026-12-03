// Comparaison de la parole à la phrase attendue (règles de listen.js, prototype) : mot à
// mot, sans accents ni ponctuation, par plus longue sous-suite commune ; les mots en trop
// retirent un demi-mot ; la meilleure des transcriptions proposées l'emporte. Les nombres
// dits en chiffres (« tengo 3 hermanos ») valent le mot.
import type { Lang } from '../../content/types'
import type { Verdict } from '../../db/types'

export interface SpokenWord {
  text: string
  ok: boolean
}

export interface SpeechMatch {
  words: SpokenWord[]
  /** 0 à 1. */
  score: number
  heard: string
}

/** Mot normalisé : minuscules, sans accents ni ponctuation (apostrophe interne gardée). */
export const normWord = (w: string): string =>
  w
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}']/gu, '')
    .replace(/^'+|'+$/g, '')

interface Token {
  raw: string
  n: string
}

/** Mots d'un texte ; ce qui est entre parenthèses ne se dit pas. */
const tokens = (text: string): Token[] =>
  text
    .replace(/\([^)]*\)/g, ' ')
    .split(/\s+/)
    .map((raw) => ({ raw, n: normWord(raw) }))
    .filter((t) => t.n)

// 0 à 20, puis les dizaines (le prototype s'arrêtait à 10)
const NUMBERS: Record<Lang, Record<number, string>> = {
  es: table(
    'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte',
    {
      30: 'treinta',
      40: 'cuarenta',
      50: 'cincuenta',
      60: 'sesenta',
      70: 'setenta',
      80: 'ochenta',
      90: 'noventa',
      100: 'cien'
    }
  ),
  it: table(
    'zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove venti',
    {
      30: 'trenta',
      40: 'quaranta',
      50: 'cinquanta',
      60: 'sessanta',
      70: 'settanta',
      80: 'ottanta',
      90: 'novanta',
      100: 'cento'
    }
  )
}

function table(units: string, tens: Record<number, string>): Record<number, string> {
  const out: Record<number, string> = { ...tens }
  units.split(' ').forEach((w, i) => (out[i] = w))
  return out
}

/** Deux mots normalisés égaux, ou un nombre en chiffres et son nom. */
function same(a: string, b: string, lang: Lang): boolean {
  if (a === b) return true
  const names = NUMBERS[lang]
  if (/^\d+$/.test(b)) return names[Number(b)] === a
  if (/^\d+$/.test(a)) return names[Number(a)] === b
  return false
}

export function compareSpeech(
  expected: string,
  heardList: readonly string[],
  lang: Lang
): SpeechMatch {
  const exp = tokens(expected)
  let best: SpeechMatch = {
    words: exp.map((w) => ({ text: w.raw, ok: false })),
    score: 0,
    heard: heardList[0] ?? ''
  }
  if (exp.length === 0) return { ...best, score: 1 }
  for (const h of heardList) {
    const got = tokens(h)
    // Table de plus longue sous-suite commune, remplie depuis la fin
    const L = Array.from({ length: exp.length + 1 }, () =>
      new Array<number>(got.length + 1).fill(0)
    )
    const at = (i: number, j: number) => L[i]?.[j] ?? 0
    for (let i = exp.length - 1; i >= 0; i--) {
      const row = L[i] as number[]
      for (let j = got.length - 1; j >= 0; j--) {
        row[j] = same(exp[i]?.n ?? '', got[j]?.n ?? '', lang)
          ? at(i + 1, j + 1) + 1
          : Math.max(at(i + 1, j), at(i, j + 1))
      }
    }
    const ok = exp.map(() => false)
    for (let i = 0, j = 0; i < exp.length && j < got.length;) {
      if (same(exp[i]?.n ?? '', got[j]?.n ?? '', lang)) {
        ok[i] = true
        i++
        j++
      } else if (at(i + 1, j) >= at(i, j + 1)) i++
      else j++
    }
    const common = at(0, 0)
    const extra = Math.max(0, got.length - common)
    const score = Math.max(0, (common - extra * 0.5) / exp.length)
    if (score > best.score) {
      best = { words: exp.map((w, i) => ({ text: w.raw, ok: ok[i] ?? false })), score, heard: h }
    }
  }
  return best
}

/** Juste (≥ 85 %), presque (≥ 60 %), faux. */
export const verdictOfScore = (score: number): Verdict =>
  score >= 0.85 ? 'ok' : score >= 0.6 ? 'close' : 'wrong'
