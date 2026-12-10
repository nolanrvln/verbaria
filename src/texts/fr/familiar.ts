// Textes de base du familier : première ouverture, séance, onglet Familier.
// Noms d'espèce, de stades et de chromas : surchargés par chaque édition (Toledo, Sidereus).

const plural = (n: number, one: string, many: string) => (n > 1 ? many : one)
const fmt = (n: number) => n.toLocaleString('fr-FR')

export const familiar = {
  atlasPages: [
    {
      title: 'Un atlas à remplir',
      body: 'Chaque mot que vous apprenez devient une étoile ; les mots d’un même thème forment une constellation.'
    },
    {
      title: 'Une séance par nuit',
      body: 'Chaque soir, quelques révisions et quelques mots nouveaux : vos constellations s’achèvent peu à peu.'
    },
    {
      title: 'Un familier vous accompagne',
      body: 'Il gagne de la lumière à chaque réponse et grandit avec votre vocabulaire.'
    }
  ] as { title: string; body: string }[],
  atlasNext: 'Suivant',
  atlasSkip: 'Passer la présentation',
  awakenTitle: 'Votre familier s’éveille',
  awakenRarity: (chroma: string, rarity: string) => `Robe ${chroma} (${rarity}).`,
  nameLabel: 'Son nom',
  awaken: 'L’accueillir',
  speciesName: 'Familier',
  stageNames: [
    'Premier stade',
    'Deuxième stade',
    'Troisième stade',
    'Quatrième stade',
    'Dernier stade'
  ] as string[],
  chromaNames: ['ordinaire', 'claire', 'nocturne'] as string[],
  rarityNames: ['normal', 'rare', 'très rare'] as string[],
  asleep: 'Il dort. Une réponse suffira à le réveiller.',
  astrolabe: (done: number, total: number) =>
    `Astrolabe : ${done} ${plural(done, 'étoile allumée', 'étoiles allumées')} sur ${total}`,
  lightGain: (n: number) => `+${n}`,
  lightGainLabel: (n: number) => `${n} de lumière gagnée`,
  summaryLight: (n: number) => `${fmt(n)} de lumière pour votre familier`,
  evolutionTitle: (name: string, stage: string) => `${name} devient ${stage} !`,
  evolutionSkip: 'Passer',
  summaryEvolved: (name: string, stage: string) => `Évolution : ${name} est maintenant ${stage}.`,
  summaryChroma: (chroma: string, rarity: string) => `Nouvelle robe : ${chroma} (${rarity}).`,
  lightTotal: (n: number) => `${fmt(n)} de lumière`,
  rename: 'Renommer',
  renameSave: 'Garder ce nom',
  renameCancel: 'Annuler',
  nextStageTitle: (stage: string) => `Vers ${stage}`,
  needLight: (have: number, need: number) => `Lumière : ${fmt(have)} sur ${fmt(need)}`,
  needWritten: (pct: number, level: string) =>
    `Mots ${level} écrits sans aide ou déjà connus : ${pct} % sur 50 %`,
  lastStage: 'Il a atteint son dernier stade.',
  stagesTitle: 'Les cinq stades',
  stageReached: 'atteint',
  stageNext: 'prochain',
  stageVeiled: 'à venir',
  noFamiliar: 'Votre familier s’éveillera à la première ouverture de la langue, sur la Nuit.'
} satisfies Record<string, unknown>
