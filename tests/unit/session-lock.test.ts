import { describe, expect, it } from 'vitest'
import { beginSession, sessionLock } from '../../src/app/session-lock.svelte'

describe('indicateur « séance en cours »', () => {
  it('se lève et se rabaisse, même avec deux séances imbriquées', () => {
    expect(sessionLock.active).toBe(false)
    const endA = beginSession()
    const endB = beginSession()
    expect(sessionLock.active).toBe(true)
    endA()
    endA()
    expect(sessionLock.active).toBe(true)
    endB()
    expect(sessionLock.active).toBe(false)
  })
})
