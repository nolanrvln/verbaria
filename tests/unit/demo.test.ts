import { describe, expect, it } from 'vitest'
import { loadContent } from '../../src/content/load'
import type { Exercise } from '../../src/db/types'
import { demoOutcome, demoQuestion } from '../../src/features/demo/demo'
import { EX } from '../../src/features/srs/exercises'

describe('écran de démonstration', () => {
  it.each(['es', 'it'] as const)('présente chacun des 6 exercices (%s)', async (lang) => {
    const content = await loadContent(lang)
    for (const ex of Object.values(EX) as Exercise[]) {
      const q = demoQuestion(content, ex, Math.random, true)
      expect(q, `exercice ${ex}`).not.toBeNull()
    }
  })
  it('corrige sans rien débloquer ni enregistrer', async () => {
    const content = await loadContent('es')
    const q = demoQuestion(content, EX.write, () => 0, true)
    if (!q) throw new Error('pas de question')
    const outcome = demoOutcome(EX.write, q, { input: q.solution, hint: 0 }, 4000)
    expect(outcome).toMatchObject({ correction: { verdict: 'ok' }, unlocked: [] })
  })
  it('Dictée sans voix : posée comme Écrire', async () => {
    const content = await loadContent('es')
    expect(demoQuestion(content, EX.dictation, () => 0, false)?.presented).toBe(EX.write)
  })
})
