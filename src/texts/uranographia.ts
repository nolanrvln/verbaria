// Édition de base. Toute clé du catalogue doit exister ici : une clé manquante
// est une erreur de compilation (`satisfies`). Les autres éditions ne font que surcharger.
import type { Lang } from '../content/types'

const dateFr = (time: number) =>
  new Date(time).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

export const uranographia = {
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
  contentLoading: 'Chargement des mots…',

  newWord: 'Mot nouveau',
  understood: 'Continuer',
  listen: 'Écouter',
  listenExample: 'Écouter l’exemple',
  noVoice: (lang: string) =>
    `Aucune voix ${lang} sur cet appareil : l’écoute est désactivée. Installez-en une dans les réglages de synthèse vocale du téléphone.`,
  recognizeAsk: 'Que signifie…',
  writeAsk: (lang: string) => `Écrivez en ${lang.toLowerCase()}`,
  clozeAsk: 'Complétez la phrase',
  clozeGap: 'mot manquant',
  dictationAsk: (lang: string) => `Écrivez le mot ${lang.toLowerCase()} que vous entendez`,
  listenAgain: 'Réécouter',
  conjugationAsk: 'Conjuguez (avec le pronom réfléchi s’il y en a un)',
  echoAsk: 'Écoutez, puis répétez la phrase',
  echoRead: 'Lisez la phrase à voix haute',
  speakNow: '🎙 Parler',
  listening: 'J’écoute…',
  stopListening: 'J’ai fini',
  retry: 'Réessayer',
  selfInstead: 'M’auto-évaluer',
  selfAsk: 'Comment c’était ?',
  selfRate: { ok: 'Bien dit', close: 'Presque', wrong: 'Raté' },
  heardLabel: 'J’ai entendu',
  micNoticeTitle: 'Avant d’utiliser le micro',
  micNoticeBody:
    'Pour noter votre prononciation, le navigateur envoie l’audio aux serveurs de Google, qui le transcrivent. Sans cela, vous vous auto-évaluez. Ce choix est gardé.',
  micAccept: 'Utiliser le micro',
  micDecline: 'M’auto-évaluer',
  listenFailures: {
    'no-speech': 'Je n’ai rien entendu. Approchez le téléphone et réessayez.',
    denied: 'Le micro est refusé. Vous pouvez vous auto-évaluer.',
    network: 'La reconnaissance demande une connexion. Vous pouvez vous auto-évaluer.',
    'no-mic': 'Aucun micro trouvé. Vous pouvez vous auto-évaluer.',
    failed: 'La reconnaissance a échoué. Vous pouvez vous auto-évaluer.'
  },
  answerLabel: 'Votre réponse',
  validate: 'Valider',
  hint: 'Indice',
  accentBar: 'Accents',
  next: 'Suivant',
  verdicts: {
    ok: 'Juste',
    accent: 'Presque : erreur d’accent',
    article: 'Presque : article manquant ou faux',
    close: 'Presque',
    wrong: 'Faux'
  },
  withHint: 'Juste, avec un indice : compte comme « presque ».',
  expectedSynonym: (word: string) => `On attendait « ${word} ».`,
  solutionLabel: 'Réponse',
  unlockedWrite: 'Nouvel exercice débloqué pour ce mot : Écrire, dès demain.',
  progressLabel: (done: number, total: number) => `Question ${done} sur ${total}`,
  quit: 'Quitter',
  quitTitle: 'Quitter la séance ?',
  quitBody: 'Les réponses déjà données sont enregistrées.',
  quitConfirm: 'Quitter',
  quitCancel: 'Continuer la séance',
  summaryTitle: 'Bilan de la séance',
  summaryAnswers: (n: number) => `${n} réponse${n > 1 ? 's' : ''}`,
  summaryOk: (n: number) => `${n} juste${n > 1 ? 's' : ''}`,
  summaryClose: (n: number) => `${n} presque`,
  summaryWrong: (n: number) => `${n} faux`,
  summaryNew: (n: number) => `${n} mot${n > 1 ? 's' : ''} découvert${n > 1 ? 's' : ''}`,
  summaryUnlocked: (n: number) => `${n} exercice${n > 1 ? 's' : ''} débloqué${n > 1 ? 's' : ''}`,
  backHome: 'Retour à l’accueil',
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
