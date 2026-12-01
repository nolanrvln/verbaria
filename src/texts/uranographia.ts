// Édition de base. Toute clé du catalogue doit exister ici : une clé manquante
// est une erreur de compilation (`satisfies`). Les autres éditions ne font que surcharger.

const dateFr = (time: number) =>
  new Date(time).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

export const uranographia = {
  appName: 'Verbaria',
  start: 'Commencer',
  loading: 'Ouverture de l’atlas…',

  homeTitle: 'Verbaria',
  homeTagline: 'Le vocabulaire de l’espagnol et de l’italien, étoile après étoile.',
  homeComingSoon: 'Les exercices arrivent bientôt.',
  openData: 'Données',
  back: 'Retour',

  dataTitle: 'Données',
  dataIntro: 'Tout reste sur cet appareil. Exportez régulièrement pour ne rien perdre.',
  persistentStorage: 'Stockage persistant',
  persistentYes: 'accordé',
  persistentNo: 'non accordé',
  persistentUnknown: 'non disponible',
  lastExport: 'Dernier export',
  neverExported: 'jamais',
  formatDate: dateFr,
  exportButton: 'Exporter',
  importButton: 'Importer',
  appVersion: 'Version de l’appli',
  schemaVersion: 'Version du schéma',

  exportShared: 'Sauvegarde partagée.',
  exportDownloaded: 'Sauvegarde téléchargée.',
  exportCancelled: 'Export annulé.',
  exportFailed: 'L’export a échoué.',

  importConfirmTitle: 'Remplacer toutes les données ?',
  importConfirmBody: (exportedAt: string) =>
    `Sauvegarde du ${dateFr(Date.parse(exportedAt))}. Les données actuelles seront remplacées.`,
  importRows: (table: string, count: number) => `${table} : ${count}`,
  importConfirm: 'Remplacer',
  importCancel: 'Annuler',
  importDone: 'Données importées.',
  importFailed: 'L’import a échoué ; rien n’a été modifié.',
  importErrors: {
    'invalid-json': 'Ce fichier n’est pas une sauvegarde lisible.',
    'not-verbaria': 'Ce fichier n’est pas une sauvegarde Verbaria.',
    'bad-shape': 'Cette sauvegarde est abîmée.',
    'too-new':
      'Cette sauvegarde vient d’une version plus récente de Verbaria. Mettez l’appli à jour, puis réessayez.',
    'unknown-table': 'Cette sauvegarde contient des données inconnues.',
    'missing-table': 'Cette sauvegarde est incomplète.'
  },

  exportReminder: (days: number) =>
    `${days} jours d’usage depuis votre dernière sauvegarde. Pensez à exporter vos données.`,
  exportReminderAction: 'Exporter',

  updateAvailable: 'Nouvelle version disponible.',
  updateApply: 'Mettre à jour',
  updateLater: 'Plus tard',
  updateBlocked: 'Terminez la séance en cours pour mettre à jour.',
  offlineReady: 'Verbaria marche désormais hors ligne.',
  dismiss: 'OK',

  fallbackTitle: 'Verbaria n’a pas pu s’ouvrir',
  fallbackBody:
    'Vos données sont encore sur l’appareil. Exportez-les avant toute autre manipulation.',
  fallbackExport: 'Exporter les données brutes',
  fallbackRetry: 'Réessayer',
  fallbackDetails: 'Détail de l’erreur'
} satisfies Record<string, unknown>

export type Texts = typeof uranographia
