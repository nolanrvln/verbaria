// Lecture vocale via le navigateur (Web Speech API), portée de tts.js :
// meilleure voix choisie d'office (réglable par langue, dans les réglages du profil),
// longs textes découpés,
// lecture relancée après une mise en veille. `voice.status` dit si l'écoute est possible.
import { LANG_INFO } from '../../content/lang-info'
import type { Lang } from '../../content/types'
import { chunks, words } from './text'
import { isNatural, pickVoice, rankVoices } from './voice'

export type VoiceStatus = 'pending' | 'ready' | 'none'

const state = $state<{ status: VoiceStatus; speaking: string | null }>({
  status: 'pending',
  speaking: null
})
export const voice = {
  get status() {
    return state.status
  },
  /** Clé du texte en cours de lecture, ou null. */
  get speaking() {
    return state.speaking
  }
}

let lang: Lang = 'es'
let current: SpeechSynthesisVoice | null = null
/** Voix choisie dans les réglages (null = choix automatique) et vitesse (profil, v4). */
let chosen: string | null = null
let speed = 1
let token = 0
let keepAlive: ReturnType<typeof setInterval> | undefined
let poll: ReturnType<typeof setInterval> | undefined

const supported = () => typeof window !== 'undefined' && 'speechSynthesis' in window
const isAndroid = () => typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent)

function storage(key: string, value?: string): string | null {
  try {
    if (value !== undefined) localStorage.setItem(key, value)
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function refresh() {
  if (!supported()) return
  const target = LANG_INFO[lang].bcp47
  current = pickVoice(speechSynthesis.getVoices(), target, chosen)
  if (current) state.status = 'ready'
}

export interface VoicePrefs {
  voice: string | null
  speed: number
}

/**
 * Prépare la voix d'une langue, avec les réglages de son profil. Sans voix après ~4 s,
 * le statut passe à « none ».
 */
export function useLang(next: Lang, prefs: VoicePrefs = { voice: null, speed: 1 }) {
  lang = next
  chosen = prefs.voice
  speed = prefs.speed || 1
  current = null
  state.status = 'pending'
  if (!supported()) {
    state.status = 'none'
    return
  }
  refresh()
  if (current) return
  clearInterval(poll)
  let tries = 0
  // Certains navigateurs ne déclenchent pas « voiceschanged » : on réessaie quelques fois
  poll = setInterval(() => {
    refresh()
    if (current) clearInterval(poll)
    else if (++tries > 10) {
      clearInterval(poll)
      state.status = 'none'
    }
  }, 400)
}

if (supported()) {
  speechSynthesis.addEventListener?.('voiceschanged', refresh)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && speechSynthesis.paused) speechSynthesis.resume()
  })
}

export function stop() {
  if (!supported()) return
  token++
  clearInterval(keepAlive)
  speechSynthesis.cancel()
  state.speaking = null
}

function utter(text: string, rate: number): SpeechSynthesisUtterance {
  const u = new SpeechSynthesisUtterance(text)
  u.lang = current?.lang ?? LANG_INFO[lang].bcp47
  u.rate = Math.max(0.3, Math.min(2, rate * speed))
  if (current) u.voice = current
  return u
}

interface SpeakOptions {
  key?: string
  pieces?: string[] | null
  gap?: number
}

/** Lit un texte ; la promesse se résout à la fin (ou à l'interruption). */
export function speak(text: string, rate = 0.9, options: SpeakOptions = {}): Promise<void> {
  const { key = text, pieces = null, gap = 0 } = options
  if (!supported() || state.status === 'none') return Promise.resolve()
  const parts = pieces ?? chunks(text)
  if (!parts.length) return Promise.resolve()
  const mine = ++token
  clearInterval(keepAlive)
  speechSynthesis.cancel()
  state.speaking = key
  return new Promise((resolve) => {
    const finish = () => {
      if (mine === token) {
        clearInterval(keepAlive)
        state.speaking = null
      }
      resolve()
    }
    let i = 0
    const next = () => {
      if (mine !== token) return resolve()
      const part = parts[i++]
      if (part === undefined) return finish()
      const u = utter(part, rate)
      u.onend = () => (gap ? setTimeout(next, gap) : next())
      u.onerror = (e) => (e.error === 'interrupted' || e.error === 'canceled' ? resolve() : next())
      speechSynthesis.speak(u)
    }
    // Chrome perd parfois l'énoncé lancé juste après cancel() : un court délai l'évite
    setTimeout(next, 60)
    // Chrome (ordinateur) coupe les lectures longues ; sur Android, pause/reprise casse la voix
    if (!isAndroid()) {
      keepAlive = setInterval(() => {
        if (mine !== token || !speechSynthesis.speaking) return clearInterval(keepAlive)
        speechSynthesis.pause()
        speechSynthesis.resume()
      }, 10000)
    }
  })
}

/** Lecture mot à mot, lente et détachée (dictée). */
export const speakSlow = (text: string, key = `slow:${text}`) =>
  speak(text, 0.7, { key, pieces: words(text), gap: 350 })

/** Change la voix de la langue en cours (l'enregistrement revient aux réglages). */
export function setVoice(name: string | null) {
  chosen = name
  refresh()
}

/** Change la vitesse de la langue en cours (l'enregistrement revient aux réglages). */
export function setSpeed(value: number) {
  speed = value
}

/** Voix disponibles pour une langue (réglages), la mieux notée d'abord. */
export function voicesFor(l: Lang): { name: string; natural: boolean }[] {
  if (!supported()) return []
  return rankVoices(speechSynthesis.getVoices(), LANG_INFO[l].bcp47).map((v) => ({
    name: v.name,
    natural: isNatural(v)
  }))
}

/** Vrai la première fois seulement qu'on signale l'absence de voix pour une langue. */
export function shouldWarnNoVoice(l: Lang): boolean {
  const key = `verbaria:no-voice-warned:${l}`
  if (storage(key) === '1') return false
  storage(key, '1')
  return true
}
