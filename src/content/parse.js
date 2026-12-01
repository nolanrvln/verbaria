// Transforme le texte d'un fichier de contenu en liste de mots.
export function parseDeck(text, { lang, level, startRank = 0 }) {
  const words = []
  let theme = 'general'
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('#')) { theme = line.slice(1).trim(); continue }
    const [es, fr, type, ex, exFr] = line.split('|').map(s => s?.trim())
    words.push({
      id: `${lang}:${es}`,
      lang, level, theme, type,
      rank: startRank + words.length,
      target: es.split('/').map(s => s.trim()),   // réponses acceptées dans la langue étudiée
      native: fr.split('/').map(s => s.trim()),   // traductions acceptées en français
      ex, exFr
    })
  }
  return words
}
