import type { TextOverrides } from './types'

/** Édition espagnole : surcharges seulement. */
export const toledo = {
  start: 'Abrir el astrolabio',
  skySoon: 'Les Tables de Tolède sont encore sur le métier du graveur.',
  atlasPages: [
    {
      title: 'Las Tablas de Toledo',
      body: 'Comme les astronomes d’Alphonse X, vous dressez la carte du ciel : chaque mot espagnol appris y devient une étoile.'
    },
    {
      title: 'Una noche, una sesión',
      body: 'Chaque soir, ouvrez l’astrolabe : quelques révisions, quelques mots nouveaux, et vos constellations s’achèvent.'
    },
    {
      title: 'El lince ibérico',
      body: 'Un lynx de la sierra veille sur vos tables. Il gagne de la lumière à chaque réponse et grandit avec votre vocabulaire.'
    }
  ],
  awakenTitle: 'Un lynx s’éveille dans la sierra',
  speciesName: 'Lince ibérico',
  stageNames: ['Cachorro', 'Lince', 'Lince real', 'Lince astrónomo', 'Lince celeste'],
  chromaNames: ['Pardo', 'Nieve', 'Noche']
} satisfies TextOverrides
