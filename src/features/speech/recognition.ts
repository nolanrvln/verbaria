// Reconnaissance vocale du navigateur (Web Speech API), règles de listen.js et D5 :
// avec réseau, reconnaissance du navigateur (serveurs de Google) ; sur ordinateur, en local
// (`processLocally`) quand le navigateur le permet ; sinon, l'élève s'auto-évalue.
// Chaque erreur devient un cas nommé, pour un repli clair.

/** Cas d'échec : aucune parole, micro refusé, réseau coupé, pas de micro, autre. */
export type ListenFailure = 'no-speech' | 'denied' | 'network' | 'no-mic' | 'failed'

export class ListenError extends Error {
  constructor(readonly failure: ListenFailure) {
    super(failure)
  }
}

// Sous-ensemble de l'API utilisé ici (absente des types DOM de TypeScript)
interface RecAlternative {
  transcript: string
}
interface RecEvent {
  results: ArrayLike<ArrayLike<RecAlternative>>
}
export interface Recognizer {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  processLocally?: boolean
  onresult: ((e: RecEvent) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
export interface RecognizerClass {
  new (): Recognizer
  available?: (options: { langs: string[]; processLocally: boolean }) => Promise<string>
}

export function recognizerClass(): RecognizerClass | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as Record<string, RecognizerClass | undefined>
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

const isMobile = () =>
  typeof navigator !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)

/** Reconnaissance locale possible : ordinateur, et modèle de la langue déjà installé. */
export async function canRecognizeLocally(Rec: RecognizerClass | null, bcp47: string) {
  if (!Rec?.available || isMobile()) return false
  try {
    return (await Rec.available({ langs: [bcp47], processLocally: true })) === 'available'
  } catch {
    return false
  }
}

export type SpeechMode = 'online' | 'local' | 'self'

/** Comment noter la Répétition maintenant : reconnaissance (en ligne ou locale) ou auto-évaluation. */
export async function speechMode(
  Rec: RecognizerClass | null,
  bcp47: string,
  online: boolean
): Promise<SpeechMode> {
  if (!Rec) return 'self'
  if (await canRecognizeLocally(Rec, bcp47)) return 'local'
  return online ? 'online' : 'self'
}

const FAILURES: Record<string, ListenFailure | null> = {
  'not-allowed': 'denied',
  'service-not-allowed': 'denied',
  'no-speech': 'no-speech',
  'audio-capture': 'no-mic',
  network: 'network',
  'language-not-supported': 'failed',
  aborted: null
}

export interface Listening extends Promise<string[]> {
  stop(): void
}

/**
 * Écoute une phrase et renvoie les transcriptions proposées (5 au plus). Une fin sans rien
 * entendu (coupure automatique d'Android, silence) est un échec « no-speech ». Arrêt forcé
 * après `maxMs`.
 */
export function listen(
  Rec: RecognizerClass,
  { lang, local = false, maxMs = 12000 }: { lang: string; local?: boolean; maxMs?: number }
): Listening {
  const rec = new Rec()
  rec.lang = lang
  rec.interimResults = false
  rec.maxAlternatives = 5
  rec.continuous = false
  if (local) rec.processLocally = true
  const promise = new Promise<string[]>((resolve, reject) => {
    let heard: string[] = []
    let failure: ListenFailure | null = null
    rec.onresult = (e) => {
      const last = e.results[e.results.length - 1]
      if (last) heard = Array.from(last, (a) => a.transcript.trim()).filter(Boolean)
    }
    rec.onerror = (e) => {
      const f = FAILURES[e.error]
      failure = f === undefined ? 'failed' : f
    }
    rec.onend = () => {
      clearTimeout(timer)
      if (heard.length > 0) resolve(heard)
      else reject(new ListenError(failure ?? 'no-speech'))
    }
  })
  try {
    rec.start()
  } catch {
    return Object.assign(Promise.reject(new ListenError('failed')), { stop: () => {} })
  }
  const timer = setTimeout(() => rec.stop(), maxMs)
  return Object.assign(promise, { stop: () => rec.stop() })
}
