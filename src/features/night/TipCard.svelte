<script lang="ts">
  // Le conseil du moment, avec son action éventuelle et « Plus tard ».
  import type { Texts } from '../../texts'
  import type { TipId } from './tips'

  let {
    tip,
    texts,
    onaction,
    ondismiss
  }: { tip: TipId; texts: Texts; onaction: (tip: TipId) => void; ondismiss: () => void } = $props()

  const action = $derived(texts.tipActions[tip as keyof typeof texts.tipActions])
</script>

<aside class="tip" data-testid={`tip-${tip}`} aria-label={texts.tipsLabel}>
  <p>{texts.tips[tip]}</p>
  <div class="actions">
    {#if action}<button type="button" onclick={() => onaction(tip)}>{action}</button>{/if}
    <button type="button" class="secondary" onclick={ondismiss}>{texts.tipDismiss}</button>
  </div>
</aside>

<style>
  .tip {
    padding: 0.75rem 1rem;
    border-left: 3px solid #d8b86a;
    background: #1c2c52;
    border-radius: 0.25rem;
  }
  .tip p {
    margin-top: 0;
  }
</style>
