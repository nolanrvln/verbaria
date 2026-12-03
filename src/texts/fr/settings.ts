// Textes de base : Réglages.
import type { Edition } from '../../db/types'

export const settings = {
  settingsTitle: 'Réglages',
  settingsLearning: 'Apprentissage',
  settingsNewPerDay: 'Mots nouveaux par jour',
  settingsMaxReviews: 'Révisions au plus par séance',
  settingsNoProfile: 'Commencez cette langue sur la Nuit pour régler son apprentissage.',
  settingsLang: 'Langue et édition',
  settingsEdition: 'Édition',
  editionNames: {
    uranographia: 'Uranographia',
    toledo: 'Tablas de Toledo',
    sidereus: 'Sidereus Nuncius'
  } satisfies Record<Edition, string>,
  settingsEditionNote: 'Chaque langue a son édition.',
  settingsVoice: 'Voix et animations',
  settingsVoiceChoice: 'Voix',
  settingsVoiceAuto: 'Choix automatique',
  settingsVoiceNatural: (name: string) => `★ ${name}`,
  settingsVoiceNone: 'Aucune voix pour cette langue sur cet appareil.',
  settingsSpeed: 'Vitesse de lecture',
  formatSpeed: (x: number) => `× ${x.toLocaleString('fr-FR', { minimumFractionDigits: 1 })}`,
  settingsTry: 'Essayer',
  voiceSample: { es: 'Hola, ¿qué tal la noche?', it: 'Ciao, com’è la notte?' },
  settingsLowMotion: 'Animations réduites',
  settingsLowMotionSystem: 'Le réglage du système demande déjà des animations réduites.',
  settingsMic: 'Micro',
  settingsMicState: 'Avis sur l’audio envoyé à Google',
  settingsMicStates: {
    accepted: 'accepté : notation automatique',
    declined: 'refusé : auto-évaluation',
    unset: 'pas encore montré'
  },
  settingsMicReset: 'Revoir l’avis',
  settingsData: 'Données'
} satisfies Record<string, unknown>
