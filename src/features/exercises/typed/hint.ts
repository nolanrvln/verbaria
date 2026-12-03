// Indice progressif des exercices écrits.
import type { Hint } from '../../../db/types'

const isLetter = (ch: string | undefined) => ch !== undefined && /\p{L}/u.test(ch)

/**
 * Indice progressif : 1 = initiale de chaque mot (« e_ p____ »), 2 = une lettre sur deux
 * en plus (« e_ p_r_o »), comme le prototype. Écart voulu : l'initiale est la première
 * lettre après un signe (« ¿q__ », « l'a____ »), là où le prototype masquait « q » et « a ».
 */
export function hintText(answer: string, level: Hint): string {
  if (level === 0) return ''
  return answer
    .split(' ')
    .map((w) => {
      const chars = [...w]
      return chars
        .map((ch, i) => {
          if (!isLetter(ch) || !isLetter(chars[i - 1])) return ch
          return level >= 2 && i % 2 === 0 ? ch : '_'
        })
        .join('')
    })
    .join(' ')
}
