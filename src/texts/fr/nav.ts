// Textes de base : onglets, en-tête, écrans d'attente.
import type { Tab } from '../../app/nav/stack'

export const nav = {
  tabsLabel: 'Navigation principale',
  tabNames: {
    night: 'Nuit',
    sky: 'Ciel',
    familiar: 'Familier',
    register: 'Registre'
  } satisfies Record<Tab, string>,
  settingsOpen: 'Réglages',
  backArrow: '‹ Retour',
  skySoon: 'La carte du ciel se grave encore. Elle arrive bientôt.',
  familiarSoon: 'Votre familier dort encore. Il s’éveillera bientôt.'
} satisfies Record<string, unknown>
