// Transforme le texte d'un fichier de contenu en liste de mots.
export function parseDeck(text, { lang, level, startRank = 0 }) {
  const words = []
  let theme = 'general'
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('#')) { theme = line.slice(1).trim(); continue }
    const [es, fr, type, ex, exFr, origin] = line.split('|').map(s => s?.trim())
    // `@forme-d'origine` en 6e champ : l'identité reste celle d'avant la correction (D15)
    const key = origin?.startsWith('@') ? origin.slice(1).trim() : es
    words.push({
      id: `${lang}:${key}`,
      lang, level, theme, type,
      rank: startRank + words.length,
      target: es.split('/').map(s => s.trim()),   // réponses acceptées dans la langue étudiée
      native: fr.split('/').map(s => s.trim()),   // traductions acceptées en français
      ex, exFr
    })
  }
  return words
}

// Assemble les fichiers d'une langue dans l'ordre d'apprentissage ; deux lignes de même identité sont refusées.
export function parseDecks(decks, lang) {
  const all = []
  for (const [text, level] of decks) all.push(...parseDeck(text, { lang, level, startRank: all.length }))
  assertUniqueIds(all)
  return all
}

export function assertUniqueIds(words) {
  const seen = new Set()
  for (const w of words) {
    if (seen.has(w.id)) throw new Error(`Identité en double : ${w.id}`)
    seen.add(w.id)
  }
}
