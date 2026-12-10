import { describe, expect, it } from 'vitest'
import type { WordId } from '../../src/content/types'
import { loadNight } from '../../src/features/night/load'
import { countComets, prepareSession, startAsBeginner } from '../../src/features/session/store'
import { newCard } from '../../src/features/srs/scheduler'
import { loadRegister } from '../../src/features/stats/load'
import { loadContent } from '../../src/content/load'
import { freshDb } from './helpers'

// Mot retiré du contenu (D15) : ses cartes et réponses restent dans la base, l'appli les ignore.
const RETIRED: WordId = 'es:una palabra retirada'

describe('carte dont le mot n’existe plus dans le contenu', () => {
  it('ne casse ni la Nuit, ni le Registre, ni une séance', async () => {
    const db = freshDb()
    const now = new Date('2026-06-10T20:00:00').getTime()
    const content = await loadContent('es')
    const profile = await startAsBeginner(db, 'es', now - 9e8)
    // Carte due, comète, avec une réponse : elle compterait partout si elle n'était pas ignorée
    await db.cards.put({
      ...newCard(RETIRED, 1, 'es', now - 9e8),
      due: now - 1000,
      lapses: 8,
      stability: 2,
      state: 2
    })
    await db.cards.put({ ...newCard(RETIRED, 2, 'es', now - 9e8), due: now + 86_400_000 })
    await db.reviews.add({
      wordId: RETIRED,
      exercise: 1,
      lang: 'es',
      at: now - 3600_000,
      verdict: 'ok',
      hint: 0,
      rating: 3,
      durationMs: 1000,
      expected: null,
      presented: null,
      selfRated: false
    })

    const session = await prepareSession(db, content, profile, now)
    expect(session.items.every((i) => i.word.id !== RETIRED)).toBe(true)
    expect(session.reviews).toBe(0)
    expect(await countComets(db, content)).toBe(0)

    const night = await loadNight(db, profile, now)
    expect(night.sky).toMatchObject({ discovered: 0, comets: 0 })
    expect(night.lastWord).toBeNull()

    const register = await loadRegister(db, 'es', now)
    expect(register.summary).toMatchObject({ today: 0, total: 0, next7: 0, tomorrow: 0 })
    expect(register.funnel.steps.every((s) => s.words === 0)).toBe(true)

    // Les données restent dans la base (et donc dans l'export)
    expect(await db.cards.count()).toBe(2)
    expect(await db.reviews.count()).toBe(1)
  })
})
