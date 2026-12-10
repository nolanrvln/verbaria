import type { TextOverrides } from './types'

/** Édition italienne : surcharges seulement. */
export const sidereus = {
  start: 'Apri il cannocchiale',
  skySoon: 'La lunette de Galilée se règle encore.',
  atlasPages: [
    {
      title: 'Sidereus Nuncius',
      body: 'En 1610, Galilée tournait sa lunette vers le ciel de Venise. À votre tour : chaque mot italien appris y devient une étoile.'
    },
    {
      title: 'Una notte, una sessione',
      body: 'Chaque soir, ouvrez la lunette : quelques révisions, quelques mots nouveaux, et vos constellations s’achèvent.'
    },
    {
      title: 'La civetta',
      body: 'La chevêche de Minerve observe la nuit avec vous. Elle gagne de la lumière à chaque réponse et grandit avec votre vocabulaire.'
    }
  ],
  awakenTitle: 'Une chevêche s’éveille sous les toits de Padoue',
  speciesName: 'Civetta',
  stageNames: [
    'Pulcino',
    'Civetta',
    'Civetta di Minerva',
    'Civetta galileiana',
    'Civetta delle stelle'
  ],
  chromaNames: ['Bruna', 'Neve', 'Notte'],
  asleep: 'Elle dort. Une réponse suffira à la réveiller.',
  lastStage: 'Elle a atteint son dernier stade.'
} satisfies TextOverrides
