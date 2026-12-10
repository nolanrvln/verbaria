// Proportions de la chevêche par stade (prototype) : poussin duveteux, adulte, parée.
export const OWL = [
  { head: 1.08, hy: 8, body: 0.8, eye: 1.15, tilt: -8, fluff: true },
  { head: 1.0, hy: 0, body: 1.0, eye: 1.0, tilt: 0, fluff: false },
  { head: 0.98, hy: -2, body: 1.05, eye: 0.98, tilt: 4, fluff: false },
  { head: 0.97, hy: -3, body: 1.07, eye: 0.97, tilt: -4, fluff: false },
  { head: 0.96, hy: -4, body: 1.09, eye: 0.98, tilt: 0, fluff: false }
] as const

export const OWL_BODY =
  'M60 54 C84 54 92 78 88 96 C85 108 74 113 60 113 C46 113 35 108 32 96 C28 78 36 54 60 54 Z'
export const OWL_HEAD =
  'M60 18 C80 18 90 31 90 46 C90 61 77 70 60 70 C43 70 30 61 30 46 C30 31 40 18 60 18 Z'
/** Taches blanches du plumage. */
export const OWL_SPOTS_BODY = [
  [40, 70],
  [46, 64],
  [80, 70],
  [74, 64],
  [37, 82],
  [83, 82],
  [41, 93],
  [79, 93]
] as const
export const OWL_SPOTS_HEAD = [
  [42, 28],
  [50, 23],
  [60, 21],
  [70, 23],
  [78, 28],
  [36, 37],
  [84, 37]
] as const
/** Les « astres médicéens » de Galilée. */
export const MEDICI = [
  [14, 50],
  [22, 40],
  [98, 40],
  [106, 50]
] as const
