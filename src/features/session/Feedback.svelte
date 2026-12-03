<script lang="ts">
  import { LANG_INFO } from '../../content/lang-info'
  import type { BaseQuestion } from '../exercises/types'
  import { EX } from '../srs/exercises'
  import type { Texts } from '../../texts'
  import { dotOf, type Outcome } from './run.svelte'

  let {
    outcome,
    question,
    texts,
    onnext
  }: { outcome: Outcome; question: BaseQuestion; texts: Texts; onnext: () => void } = $props()

  const { verdict, expected } = $derived(outcome.correction)
  const tone = $derived(dotOf(verdict, outcome.hint))
  // La bonne réponse est dans la langue étudiée, sauf en Reconnaître (sens en français)
  const solutionLang = $derived(
    question.kind === 'choice' ? 'fr' : LANG_INFO[question.word.lang].bcp47
  )
</script>

<div class="feedback {tone}" role="status" data-verdict={verdict}>
  <p class="verdict">
    {verdict === 'ok' && outcome.hint > 0 ? texts.withHint : texts.verdicts[verdict]}
  </p>
  {#if outcome.correction.marks}
    <p class="marks" lang={solutionLang}>
      {#each outcome.correction.marks as mark, i (i)}
        <span class:missed={!mark.ok}>{mark.word}</span>
      {/each}
    </p>
    {#if outcome.correction.heard}
      <p class="muted">{texts.heardLabel} : « {outcome.correction.heard} »</p>
    {/if}
  {:else if expected}
    <p>{texts.expectedSynonym(expected)}</p>
  {:else if verdict !== 'ok'}
    <p>{texts.solutionLabel} : <strong lang={solutionLang}>{question.solution}</strong></p>
  {/if}
  {#if outcome.unlocked.includes(EX.write)}<p class="muted">{texts.unlockedWrite}</p>{/if}
  <button type="button" class="next-btn" onclick={onnext}>{texts.next}</button>
</div>
