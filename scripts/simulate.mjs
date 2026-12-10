// Lance scripts/simulate.ts (TypeScript + Svelte) par Vite, sans rien écrire dans le dépôt.
// Usage : node scripts/simulate.mjs [jours=90] [réussite=0.85] [graine=1] [--json]
import { createServer } from 'vite'

const [days = '90', success = '0.85', seed = '1'] = process.argv
  .slice(2)
  .filter((a) => !a.startsWith('--'))
const json = process.argv.includes('--json')

process.env.TZ ??= 'Europe/Paris'
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error'
})
try {
  const { simulate } = await server.ssrLoadModule('/scripts/simulate.ts')
  const rows = await simulate(Number(days), Number(success), Number(seed))
  if (json) console.log(JSON.stringify(rows))
  else {
    console.log(
      'jour | réponses | révisions | nouveaux | vus | Reconnaître retenu | Écrire retenu | magnitude 1 | comètes | cartes (ex. 1-6) | lumière | stade'
    )
    for (const r of rows) {
      if (r.day === 1 || r.day % 10 === 0) {
        console.log(
          [
            r.day,
            r.answers,
            r.reviews,
            r.fresh,
            r.seen,
            r.retained,
            r.written,
            r.mag1,
            r.comets,
            `${r.cards} (${r.byExercise.join('/')})`,
            r.light,
            r.stage
          ].join(' | ')
        )
      }
    }
    // Jour de chaque évolution du familier (J2c)
    for (const r of rows) {
      const before = rows[r.day - 2]?.stage ?? 0
      if (r.stage > before) console.log(`évolution vers le stade ${r.stage} : jour ${r.day}`)
    }
  }
} finally {
  await server.close()
}
