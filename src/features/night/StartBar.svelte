<script lang="ts">
  // Bouton Commencer, toujours visible au-dessus de la barre d'onglets ; Comètes à côté.
  import type { Texts } from '../../texts'

  let {
    texts,
    canStart,
    comets,
    onstart,
    oncomets
  }: {
    texts: Texts
    canStart: boolean
    comets: number
    onstart: () => void
    oncomets: () => void
  } = $props()
</script>

{#if canStart || comets > 0}
  <div class="start-bar">
    {#if canStart}<button type="button" onclick={onstart}>{texts.start}</button>{/if}
    {#if comets > 0}
      <button type="button" class="secondary" data-testid="comets" onclick={oncomets}>
        {texts.comets(comets)}
      </button>
    {/if}
  </div>
{/if}

<style>
  .start-bar {
    position: fixed;
    inset: auto 0 calc(56px + env(safe-area-inset-bottom)) 0;
    z-index: 9;
    display: flex;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: linear-gradient(transparent, #0e1a33 40%);
  }
</style>
