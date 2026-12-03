// Chargement paresseux du contenu : chaque langue est un morceau séparé du bundle,
// téléchargé seulement quand l'élève l'ouvre, avec son moteur de conjugaison.
const load = (words, conj) =>
  Promise.all([words(), conj()]).then(([m, c]) => ({
    words: m.loadWords(),
    version: m.CONTENT_VERSION,
    conj: c
  }))

export const LOADERS = {
  es: () =>
    load(
      () => import('./es/index.js'),
      () => import('./es/conjugacion.js')
    ),
  it: () =>
    load(
      () => import('./it/index.js'),
      () => import('./it/coniugazione.js')
    )
}
