// Proportions du lynx par stade (prototype) : tête, corps, pinceaux, collerette, yeux.
export const LYNX = [
  { head: 1.13, hy: 9, body: 0.74, tuft: 5, ruff: 0.5, eye: 1.15, tilt: -8 },
  { head: 1.0, hy: 0, body: 1.0, tuft: 9, ruff: 1.0, eye: 1.0, tilt: 0 },
  { head: 0.97, hy: -3, body: 1.08, tuft: 11, ruff: 1.2, eye: 0.95, tilt: 4 },
  { head: 0.96, hy: -4, body: 1.1, tuft: 12, ruff: 1.25, eye: 0.95, tilt: -3 },
  { head: 0.95, hy: -5, body: 1.12, tuft: 13, ruff: 1.3, eye: 0.97, tilt: 0 }
] as const

export const LYNX_HEAD =
  'M60 19 C74 19 85 27 86 39 L91 45 L85.5 47.5 L89 53 L82.5 54.5 C78 62 70 66 60 66 C50 66 42 62 37.5 54.5 L31 53 L34.5 47.5 L29 45 L34 39 C35 27 46 19 60 19 Z'
export const LYNX_BODY = 'M40 110 C33 90 39 62 60 60 C81 62 87 90 80 110 Z'
