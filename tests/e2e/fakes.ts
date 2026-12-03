// Voix de synthèse et reconnaissance vocale simulées (Chromium de test n'a ni l'une ni l'autre
// de façon fiable). Les textes lus vont dans `window.__spoken` ; la reconnaissance renvoie
// `window.__heard` (rien si null : « aucune parole »).
import type { Page } from '@playwright/test'

export async function fakeSpeech(page: Page, { voices = true } = {}) {
  await page.addInitScript((withVoices) => {
    const w = window as unknown as Record<string, unknown>
    w.__spoken = []
    w.__heard = null
    const list = withVoices
      ? [
          { name: 'Fake es', lang: 'es-ES', localService: true, default: true, voiceURI: 'es' },
          { name: 'Fake it', lang: 'it-IT', localService: true, default: false, voiceURI: 'it' }
        ]
      : []
    const synth = {
      speaking: false,
      paused: false,
      pending: false,
      getVoices: () => list,
      speak(u: { text: string; onend?: () => void }) {
        ;(w.__spoken as string[]).push(u.text)
        setTimeout(() => u.onend?.(), 20)
      },
      cancel() {},
      pause() {},
      resume() {},
      addEventListener() {},
      removeEventListener() {}
    }
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
    w.SpeechSynthesisUtterance = class {
      constructor(public text: string) {}
    }
    class Rec {
      onresult: ((e: unknown) => void) | null = null
      onerror: ((e: unknown) => void) | null = null
      onend: (() => void) | null = null
      start() {
        setTimeout(() => {
          const heard = w.__heard as string | null
          if (heard) this.onresult?.({ results: [[{ transcript: heard }]] })
          else this.onerror?.({ error: 'no-speech' })
          this.onend?.()
        }, 30)
      }
      stop() {}
      abort() {}
    }
    w.SpeechRecognition = Rec
    w.webkitSpeechRecognition = Rec
  }, voices)
}

/** Dernier texte lu par la voix simulée. */
export const lastSpoken = (page: Page) =>
  page.evaluate(() => {
    const spoken = (window as unknown as { __spoken: string[] }).__spoken
    return spoken[spoken.length - 1] ?? ''
  })

export const setHeard = (page: Page, text: string | null) =>
  page.evaluate((t) => ((window as unknown as { __heard: string | null }).__heard = t), text)

/** Oublie les textes déjà lus (avant une nouvelle question). */
export const clearSpoken = (page: Page) =>
  page.evaluate(() => ((window as unknown as { __spoken: string[] }).__spoken = []))
