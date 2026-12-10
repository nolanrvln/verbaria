<script lang="ts">
  // Première ouverture d'une langue (§ 4.9) : présentation de l'atlas en quelques écrans
  // courts, propres à chaque édition.
  import type { Texts } from '../../texts'

  let { texts, ondone }: { texts: Texts; ondone: () => void } = $props()

  let index = $state(0)
  const page = $derived(texts.atlasPages[index])
  const last = $derived(index >= texts.atlasPages.length - 1)
</script>

<section class="atlas" data-testid="atlas" aria-labelledby="atlas-title">
  {#if page}
    {#key index}
      <h2 id="atlas-title">{page.title}</h2>
      <p>{page.body}</p>
    {/key}
  {/if}
  <p class="muted" aria-hidden="true">{index + 1} / {texts.atlasPages.length}</p>
  <div class="actions">
    <button type="button" onclick={() => (last ? ondone() : index++)}>{texts.atlasNext}</button>
    {#if !last}
      <button type="button" class="secondary" onclick={ondone}>{texts.atlasSkip}</button>
    {/if}
  </div>
</section>

<style>
  .atlas {
    display: grid;
    gap: 0.75rem;
    min-height: 16rem;
    align-content: center;
  }
</style>
