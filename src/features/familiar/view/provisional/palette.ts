// Couleurs des chromas du dessin provisoire (prototype). Elles relèvent du dessin :
// la V2 les remplacera avec lui (D6 : les chromas deviennent la teinte des étoiles et des yeux).
import type { Chroma } from '../../../../db/types'
import type { Species } from '../../species'

export interface Palette {
  main: string
  dark: string
  belly: string
  accent: string
  glow: string
}

export const PALETTES: Record<Species, Record<Chroma, Palette>> = {
  lynx: {
    0: { main: '#d9a066', dark: '#5b3a1e', belly: '#f6e6cf', accent: '#c0392b', glow: '#f6c343' },
    1: { main: '#e8ecef', dark: '#4a5866', belly: '#ffffff', accent: '#3b6fb6', glow: '#9fd8ff' },
    2: { main: '#3a3550', dark: '#14111f', belly: '#6c6390', accent: '#f6c343', glow: '#c7a6ff' }
  },
  owl: {
    0: { main: '#8b6a4f', dark: '#3e2a1e', belly: '#ece0c8', accent: '#8e2c2c', glow: '#f3c44e' },
    1: { main: '#e6e3dc', dark: '#4f5660', belly: '#ffffff', accent: '#2f6b9a', glow: '#f7d34a' },
    2: { main: '#2e2a45', dark: '#12101f', belly: '#6a6390', accent: '#d9a441', glow: '#9fd8ff' }
  }
}

/** Mélange de deux couleurs #rrggbb (t : part de b). */
export function mix(a: string, b: string, t: number): string {
  const rgb = (x: string) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16))
  const [r1 = 0, g1 = 0, b1 = 0] = rgb(a)
  const [r2 = 0, g2 = 0, b2 = 0] = rgb(b)
  const c = (x: number, y: number) =>
    Math.round(x + (y - x) * t)
      .toString(16)
      .padStart(2, '0')
  return `#${c(r1, r2)}${c(g1, g2)}${c(b1, b2)}`
}

/** Étoile à quatre branches centrée en (x, y). */
export const sparkle = (x: number, y: number, r = 2.6, k = 0.7) =>
  `M${x} ${y - r}L${x + k} ${y - k}L${x + r} ${y}L${x + k} ${y + k}L${x} ${y + r}L${x - k} ${y + k}L${x - r} ${y}L${x - k} ${y - k}Z`

/** Couronne d'étoiles au-dessus de la tête (stade céleste). */
export const halo = (cy: number): [number, number][] =>
  Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI * (1.12 + i * 0.13)
    return [60 + Math.cos(a) * 46, cy + Math.sin(a) * 34]
  })

/** Manteau de nuit du stade céleste. */
export const nightMantle = (glow: string) => mix('#16205A', glow, 0.06)
