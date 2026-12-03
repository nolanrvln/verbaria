// Textes de base : Registre (statistiques).
const plural = (n: number, one: string, many: string) => (n > 1 ? many : one)

export const register = {
  registerSummary: 'Résumé',
  registerToday: 'Réponses aujourd’hui',
  registerRate: 'Bonnes réponses sur 30 jours',
  registerRateNone: '—',
  registerTotal: 'Réponses en tout',
  registerNext7: 'Révisions prévues sur 7 jours',
  registerTomorrow: (n: number) => `dont ${n} demain`,
  registerDetails: 'Détails',
  registerChart: 'Réponses des 30 derniers jours',
  registerChartLabel: (answers: number, good: number) =>
    `${answers} ${plural(answers, 'réponse', 'réponses')}, dont ${good} ${plural(good, 'juste', 'justes')}`,
  registerTable: 'Voir le tableau',
  registerDay: 'Jour',
  registerAnswers: 'Réponses',
  registerGood: 'Justes',
  registerFunnel: 'Exercices retenus, par mot',
  registerWords: (n: number) => `${n} ${plural(n, 'mot', 'mots')}`,
  registerPresumed: (n: number) =>
    `${n} ${plural(n, 'mot présumé connu', 'mots présumés connus')} (test de niveau)`,
  registerNoLang: 'Choisissez une langue pour voir son registre.',
  formatPercent: (x: number) => `${Math.round(x * 100)} %`,
  formatDay: (key: string) => {
    const [y, m, d] = key.split('-').map(Number)
    return new Date(y ?? 0, (m ?? 1) - 1, d ?? 1).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short'
    })
  }
} satisfies Record<string, unknown>
