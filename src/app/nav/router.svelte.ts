// Adaptateur entre la pile de navigation (`stack.ts`) et l'historique du navigateur,
// pour que le bouton retour d'Android remonte écran poussé → onglet → Nuit → sortie.
// Garde aussi la position de défilement de chaque onglet, et place le focus sur le
// titre de chaque nouvel écran.
import { tick } from 'svelte'
import { back, depth, initialNav, push, selectTab, top } from './stack'
import type { NavState, Pushed, Tab } from './stack'

/** Marque les entrées d'historique de cette ouverture de l'appli. */
const RUN = Math.random().toString(36).slice(2)

interface Entry {
  verbaria: string
  depth: number
}
const entry = (d: number): Entry => ({ verbaria: RUN, depth: d })
const isOurs = (s: unknown): s is Entry =>
  typeof s === 'object' && s !== null && (s as Partial<Entry>).verbaria === RUN

let state = $state<NavState>(initialNav())
/** Retours lancés par l'appli elle-même, dont l'événement `popstate` est attendu. */
let pending = 0
/** Écran qui peut retenir un retour (séance avec réponses) : renvoie false pour rester. */
let guard: (() => boolean) | null = null
/** Position de défilement de chaque onglet (non réactive : lue seulement au retour). */
const scrolls: Partial<Record<Tab, number>> = {}

function remember() {
  if (!top(state)) scrolls[state.tab] = window.scrollY
}

async function settle() {
  await tick()
  window.scrollTo(0, top(state) ? 0 : (scrolls[state.tab] ?? 0))
  const title = [...document.querySelectorAll<HTMLElement>('main h1')].find(
    (h) => h.offsetParent !== null || h.classList.contains('visually-hidden')
  )
  if (title) {
    title.tabIndex = -1
    title.focus({ preventScroll: true })
  }
}

function change(next: NavState) {
  if (next === state) return
  const from = depth(state)
  const to = depth(next)
  remember()
  if (to > from) for (let d = from + 1; d <= to; d++) history.pushState(entry(d), '')
  else if (to === from) history.replaceState(entry(to), '')
  else {
    pending++
    history.go(to - from)
  }
  state = next
  void settle()
}

function onPopState(event: PopStateEvent) {
  // Entrée d'une ouverture précédente (avant un rechargement) : on continue de reculer.
  if (!isOurs(event.state)) {
    history.back()
    return
  }
  if (pending > 0) {
    pending--
    return
  }
  if (guard && !guard()) {
    history.pushState(entry(depth(state)), '')
    return
  }
  remember()
  let next: NavState | null = state
  while (next && depth(next) > event.state.depth) next = back(next)
  state = next ?? initialNav()
  void settle()
}

/** À appeler une fois au démarrage : l'appli repart toujours de la Nuit. */
export function startNav() {
  state = initialNav()
  // La position de défilement est rendue par onglet ici, pas par le navigateur.
  history.scrollRestoration = 'manual'
  history.replaceState(entry(0), '')
  window.addEventListener('popstate', onPopState)
}

export const nav = {
  get state(): NavState {
    return state
  },
  /** Écran poussé affiché, ou null pour un onglet. */
  get top(): Pushed | null {
    return top(state)
  },
  push: (screen: Pushed) => change(push(state, screen)),
  selectTab: (tab: Tab) => change(selectTab(state, tab)),
  /** Retour demandé par l'appli (bouton ‹, fin de séance) : sans garde. */
  back() {
    const next = back(state)
    if (next) change(next)
  },
  /** Installe une garde de retour ; la fonction renvoyée la retire. */
  guard(fn: () => boolean): () => void {
    guard = fn
    return () => {
      if (guard === fn) guard = null
    }
  }
}
