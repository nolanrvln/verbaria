// Chargement paresseux du contenu : chaque langue est un morceau séparé du bundle,
// téléchargé seulement quand l'élève l'ouvre.
export const LOADERS = {
  es: () =>
    import('./es/index.js').then((m) => ({ words: m.loadWords(), version: m.CONTENT_VERSION })),
  it: () =>
    import('./it/index.js').then((m) => ({ words: m.loadWords(), version: m.CONTENT_VERSION }))
}
