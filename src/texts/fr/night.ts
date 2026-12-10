// Textes de base : en-tête des onglets et Nuit (accueil).
import type { TipId } from '../../features/night/tips'

const plural = (n: number, one: string, many: string) => (n > 1 ? many : one)

export const night = {
  langPill: (name: string) => `${name} ▾`,
  langPillNone: 'Choisir une langue ▾',
  langMenu: 'Changer de langue',
  streak: (n: number) => `${n} ${plural(n, 'nuit', 'nuits')} d’observation d’affilée`,
  tipsLabel: 'Conseil',
  tips: {
    placement: 'Vous connaissez déjà des mots ? Le test de niveau vous évite de les réapprendre.',
    comets: 'Des comètes traversent votre ciel : rattrapez-les avant qu’elles ne filent.',
    evolution: 'Votre familier frémit : son évolution est proche.',
    'no-voice':
      'Aucune voix de synthèse pour cette langue sur l’appareil : l’écoute est désactivée. Installez-en une dans les réglages du téléphone.'
  } satisfies Record<TipId, string>,
  tipActions: {
    placement: 'Passer le test',
    comets: 'Capturer les comètes'
  } satisfies Partial<Record<TipId, string>>,
  tipDismiss: 'Plus tard',
  skyTitle: 'Aperçu du ciel',
  skyDiscovered: (n: number) => `${n} ${plural(n, 'étoile découverte', 'étoiles découvertes')}`,
  skyComplete: (done: number, total: number) =>
    `${done} ${plural(done, 'constellation achevée', 'constellations achevées')} sur ${total}`,
  skyComets: (n: number) => `${n} ${plural(n, 'comète', 'comètes')} à capturer`,
  lastWordTitle: 'Dernier mot observé',
  familiarSlot: 'Emplacement du familier'
} satisfies Record<string, unknown>
