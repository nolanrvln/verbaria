import { describe, expect, it } from 'vitest'
import { shouldRemindExport, usageDaysSinceExport } from '../../src/features/backup/reminder'
import { requestPersistence } from '../../src/features/backup/persist'

const days = (n: number, from = 10) =>
  Array.from({ length: n }, (_, i) => `2026-11-${String(from + i).padStart(2, '0')}`)

describe('rappel d’export', () => {
  it('ne rappelle pas avant 7 jours d’usage', () => {
    expect(shouldRemindExport({ lastExportAt: null, usageDays: days(6) })).toBe(false)
  })

  it('rappelle après 7 jours d’usage sans export', () => {
    expect(shouldRemindExport({ lastExportAt: null, usageDays: days(7) })).toBe(true)
  })

  it('ne compte que les jours après le dernier export', () => {
    const lastExportAt = new Date(2026, 10, 12, 20).getTime()
    // 10 → 18 : seuls 13 à 18 comptent (6 jours).
    expect(usageDaysSinceExport({ lastExportAt, usageDays: days(9) })).toBe(6)
    expect(shouldRemindExport({ lastExportAt, usageDays: days(9) })).toBe(false)
    expect(shouldRemindExport({ lastExportAt, usageDays: days(10) })).toBe(true)
  })

  it('compte des jours d’usage, pas des jours de calendrier', () => {
    const sparse = ['2026-01-01', '2026-03-01', '2026-06-01']
    expect(shouldRemindExport({ lastExportAt: null, usageDays: sparse })).toBe(false)
  })
})

describe('stockage persistant', () => {
  it('renvoie null sans API', async () => {
    expect(await requestPersistence(undefined)).toBeNull()
  })

  it('ne redemande pas si déjà accordé', async () => {
    let asked = false
    const storage = {
      persisted: async () => true,
      persist: async () => ((asked = true), true)
    }
    expect(await requestPersistence(storage)).toBe(true)
    expect(asked).toBe(false)
  })

  it('demande sinon et garde la réponse', async () => {
    const storage = { persisted: async () => false, persist: async () => false }
    expect(await requestPersistence(storage)).toBe(false)
  })
})
