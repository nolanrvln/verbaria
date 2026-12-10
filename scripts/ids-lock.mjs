// Verrou des identités publiées (D15) : scripts/identifiants-verrou.json ne fait que grandir.
// Usage : npm run ids:lock (ajoute les identités nouvelles du contenu, sans jamais en retirer).
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const LOCK_FILE = fileURLToPath(new URL('./identifiants-verrou.json', import.meta.url))

export const readLock = () => JSON.parse(readFileSync(LOCK_FILE, 'utf8'))

/** Erreurs du contenu d'une langue face au verrou (et au verrou précédent, s'il est connu). */
export function checkLock(lock, lang, words, previous = null) {
  const errors = []
  const locked = lock.ids[lang] ?? []
  const retired = lock.retired ?? {}
  const present = new Set(words.map((w) => w.id))
  const known = new Set(locked)
  for (const id of locked) {
    if (present.has(id) || id in retired) continue
    const form = id.slice(id.indexOf(':') + 1)
    errors.push(
      `${id} a disparu. Si tu as corrigé l'orthographe, ajoute \`@${form}\` à la ligne ; si tu as supprimé le mot, déclare-le dans \`retired\`.`
    )
  }
  for (const id of present) {
    if (!known.has(id)) errors.push(`${id} n'est pas dans le verrou : lance \`npm run ids:lock\`.`)
  }
  if (previous) {
    for (const id of previous.ids?.[lang] ?? []) {
      if (!known.has(id))
        errors.push(`${id} a été retiré du verrou : le verrou ne fait que grandir.`)
    }
    for (const id of Object.keys(previous.retired ?? {})) {
      if (id.startsWith(`${lang}:`) && !(id in retired))
        errors.push(`${id} a été retiré de \`retired\` : le verrou ne fait que grandir.`)
    }
  }
  return errors
}

/** Verrou augmenté des identités nouvelles d'une langue ; aucune n'est retirée. */
export function growLock(lock, lang, words) {
  const ids = [...new Set([...(lock.ids?.[lang] ?? []), ...words.map((w) => w.id)])].sort()
  return { ids: { ...lock.ids, [lang]: ids }, retired: { ...lock.retired } }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { CONTENT } = await import('../src/content/languages.js')
  const { format } = await import('prettier')
  let lock = { ids: {}, retired: {} }
  try {
    lock = readLock()
  } catch {
    // Premier verrou
  }
  for (const lang of Object.keys(CONTENT)) {
    const before = lock.ids[lang]?.length ?? 0
    lock = growLock(lock, lang, CONTENT[lang].load())
    console.log(`${lang} : ${lock.ids[lang].length} identités (+${lock.ids[lang].length - before})`)
  }
  writeFileSync(LOCK_FILE, await format(JSON.stringify(lock), { parser: 'json' }))
}
