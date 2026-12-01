import { afterEach, describe, expect, it, vi } from 'vitest'
import { boot } from '../../src/app/boot'
import { freshDb } from './helpers'

afterEach(() => vi.unstubAllGlobals())

describe('démarrage', () => {
  it('ouvre la base, crée meta et réglages, et garde la réponse du stockage persistant', async () => {
    let asked = 0
    vi.stubGlobal('navigator', {
      storage: { persisted: async () => false, persist: async () => (asked++, true) }
    })
    const db = freshDb()
    await boot(db, Date.now())
    expect((await db.meta.get('app'))?.persisted).toBe(true)
    expect(await db.settings.get('global')).toMatchObject({ activeLang: null })

    // Lancement suivant : on ne redemande pas.
    await boot(db, Date.now())
    expect(asked).toBe(1)
  })
})
