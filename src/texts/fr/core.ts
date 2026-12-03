// Textes de base : accueil, langues, test de niveau, démonstration, séance du soir.
import type { Lang } from '../../content/types'

export const core = {
  appName: 'Verbaria',
  start: 'Commencer',
  loading: 'Ouverture de l’atlas…',

  homeTitle: 'Verbaria',
  homeTagline: 'Le vocabulaire de l’espagnol et de l’italien, étoile après étoile.',
  openData: 'Données',

  langLabel: 'Langue étudiée',
  langNames: { es: 'Espagnol', it: 'Italien' } satisfies Record<Lang, string>,
  beginner: 'Je débute',
  beginnerNote:
    'Débutez par les mots les plus courants, ou passez le test de niveau pour sauter ceux que vous connaissez déjà.',
  placementOffer: 'Passer le test de niveau',
  placementRetake: 'Refaire le test de niveau',
  placementTitle: 'Test de niveau',
  placementIntro:
    'Choisissez le sens de chaque mot, des plus courants aux moins courants. Le test s’arrête à la première erreur. Vos cartes existantes sont gardées.',
  placementProgress: (level: string) => `Niveau ${level}`,
  placementResult: (level: string, word: string) =>
    `Point de départ : niveau ${level}, à partir de « ${word} ». Les mots plus courants sont présumés connus.`,
  placementAllKnown: 'Vous connaissez tous les mots testés : tous sont présumés connus.',
  placementConfirm: 'Commencer ici',
  placementCancel: 'Annuler',
  comets: (n: number) => `☄ Travailler mes comètes (${n})`,
  demoOpen: 'Essayer les exercices',
  demoTitle: 'Essayer les exercices',
  demoIntro:
    'Chaque exercice sur un mot tiré au sort. Rien n’est enregistré : vos cartes ne changent pas.',
  demoOther: 'Autre mot',
  demoNone: 'Aucun mot de cette langue ne convient à cet exercice.',
  demoNoLang: 'Choisissez d’abord une langue sur l’accueil.',
  exerciseNames: {
    1: 'Reconnaître',
    2: 'Écrire',
    3: 'Phrase à trous',
    4: 'Dictée',
    5: 'Répétition',
    6: 'Conjugaison'
  } as Record<1 | 2 | 3 | 4 | 5 | 6, string>,
  tonightTitle: 'Séance du soir',
  tonightReviews: (n: number) => `${n} révision${n > 1 ? 's' : ''}`,
  tonightNew: (n: number) => `${n} mot${n > 1 ? 's' : ''} nouveau${n > 1 ? 'x' : ''}`,
  tonightMinutes: (n: number) => `environ ${n} min`,
  tonightEmpty: 'Rien à faire ce soir. Revenez demain.',
  contentLoading: 'Chargement des mots…'
} satisfies Record<string, unknown>
