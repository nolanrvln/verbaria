<script lang="ts">
  // Auto-évaluation de la Répétition : « Bien dit », « Presque », « Raté ».
  import type { Verdict } from '../../../db/types'
  import type { Texts } from '../../../texts'

  let {
    texts,
    locked,
    onrate
  }: { texts: Texts; locked: boolean; onrate: (verdict: Verdict) => void } = $props()
  const CHOICES = ['ok', 'close', 'wrong'] as const
</script>

<div class="self-rate" role="group" aria-label={texts.selfAsk}>
  <p class="muted">{texts.selfAsk}</p>
  <div class="actions">
    {#each CHOICES as verdict (verdict)}
      <button
        type="button"
        class={verdict === 'ok' ? '' : 'secondary'}
        data-self={verdict}
        disabled={locked}
        onclick={() => onrate(verdict)}
      >
        {texts.selfRate[verdict]}
      </button>
    {/each}
  </div>
</div>
