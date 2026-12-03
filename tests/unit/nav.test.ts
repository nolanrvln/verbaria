import { describe, expect, it } from 'vitest'
import {
  back,
  depth,
  initialNav,
  pop,
  push,
  selectTab,
  top,
  type NavState
} from '../../src/app/nav/stack'

/** Applique `back` jusqu'à la sortie et renvoie les états traversés. */
function unwind(s: NavState): NavState[] {
  const seen: NavState[] = []
  let cur: NavState | null = s
  while (cur) {
    seen.push(cur)
    cur = back(cur)
  }
  return seen
}

describe('navigation', () => {
  it('démarre toujours sur la Nuit, sans écran poussé', () => {
    expect(initialNav()).toEqual({ tab: 'night', pushed: [] })
    expect(depth(initialNav())).toBe(0)
  })

  it('pile d’écrans poussés', () => {
    let s = push(initialNav(), { screen: 'settings' })
    s = push(s, { screen: 'demo' })
    expect(top(s)).toEqual({ screen: 'demo' })
    expect(depth(s)).toBe(2)
    expect(top(pop(pop(s)))).toBeNull()
  })

  it('les onglets se remplacent : une seule entrée entre la Nuit et la sortie', () => {
    let s = selectTab(initialNav(), 'sky')
    s = selectTab(s, 'familiar')
    s = selectTab(s, 'register')
    expect(depth(s)).toBe(1)
    expect(unwind(s).map((x) => x.tab)).toEqual(['register', 'night'])
  })

  it('retour : écran poussé → onglet → Nuit → sortie', () => {
    let s = selectTab(initialNav(), 'register')
    s = push(s, { screen: 'settings' })
    s = push(s, { screen: 'placement', lang: 'es' })
    const path = unwind(s)
    expect(path.map((x) => [x.tab, top(x)?.screen ?? null])).toEqual([
      ['register', 'placement'],
      ['register', 'settings'],
      ['register', null],
      ['night', null]
    ])
    expect(path.map(depth)).toEqual([3, 2, 1, 0])
  })

  it('changer d’onglet ferme les écrans poussés', () => {
    const s = push(initialNav(), { screen: 'session', lang: 'es', mode: 'daily' })
    expect(selectTab(s, 'night')).toEqual(initialNav())
    const same = initialNav()
    expect(selectTab(same, 'night')).toBe(same)
  })
})
