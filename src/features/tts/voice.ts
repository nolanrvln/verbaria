// Choix de la voix (repris de tts.js) : la bonne région d'abord, puis les voix « naturelles ».

export interface VoiceLike {
  name: string
  lang: string
  localService: boolean
}

const norm = (lang: string) => lang.replace('_', '-').toLowerCase()

/** Note d'une voix pour une langue cible (ex. « es-ES »). */
export function score(v: VoiceLike, target: string): number {
  const lang = norm(v.lang)
  const want = target.toLowerCase()
  return (
    (lang === want ? 100 : lang.startsWith(want.slice(0, 2)) ? 10 : 0) +
    (/natural|neural|online|premium|enhanced|network|wavenet/i.test(v.name) ? 8 : 0) +
    (/google/i.test(v.name) ? 3 : 0) +
    (v.localService === false ? 2 : 0) +
    (/compact|espeak|eloquence|novelty/i.test(v.name) ? -6 : 0)
  )
}

/** Voix de la langue (préférée si elle existe, sinon la mieux notée), ou null. */
export function pickVoice<V extends VoiceLike>(
  voices: readonly V[],
  target: string,
  preferred: string | null = null
): V | null {
  const prefix = target.slice(0, 2).toLowerCase()
  const mine = voices.filter((v) => norm(v.lang).startsWith(prefix))
  return (
    mine.find((v) => v.name === preferred) ??
    [...mine].sort((a, b) => score(b, target) - score(a, target))[0] ??
    null
  )
}
