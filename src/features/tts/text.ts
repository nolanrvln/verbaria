// Préparation du texte lu à voix haute (repris de tts.js du prototype).

/** Sans notes entre parenthèses ou crochets, première variante d'un « a / b », pauses à la place des « … ». */
export function cleanText(text: string | null | undefined): string {
  if (!text) return ''
  return String(text)
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .replace(/(\S+)\s*\/\s*\S+/g, '$1')
    .replace(/\s*(?:…|\.\.\.)\s*(?=[\p{L}])/gu, ', ')
    .replace(/\s*(?:…|\.\.\.)\s*/g, ' ')
    .replace(/[*_~=+#<>|]/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

/** Morceaux de `max` caractères au plus, coupés aux fins de phrase puis aux virgules (Chrome coupe vers 15 s). */
export function chunks(text: string, max = 160): string[] {
  const t = cleanText(text)
  if (t.length <= max) return t ? [t] : []
  const out: string[] = []
  for (const sentence of t.match(/[^.!?¡¿]+[.!?]*|[¡¿][^.!?]+[.!?]*/g) ?? [t]) {
    let s = sentence.trim()
    while (s.length > max) {
      const cut = Math.max(s.lastIndexOf(',', max), s.lastIndexOf(' ', max))
      const at = cut > 20 ? cut + 1 : max
      out.push(s.slice(0, at).trim())
      s = s.slice(at).trim()
    }
    if (s) out.push(s)
  }
  return out
}

/** Mots d'une phrase (la ponctuation reste collée au mot). */
export const words = (text: string): string[] =>
  cleanText(text)
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w))
