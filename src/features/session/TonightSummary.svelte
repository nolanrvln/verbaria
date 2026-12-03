<script lang="ts">
  // Résumé de la séance du soir : révisions, mots nouveaux, durée estimée.
  import type { Texts } from '../../texts'
  import type { Prepared } from './store'

  let { plan, texts }: { plan: Prepared | null; texts: Texts } = $props()
</script>

<section class="tonight" aria-labelledby="tonight-title">
  <h2 id="tonight-title">{texts.tonightTitle}</h2>
  {#if !plan}
    <p class="muted">{texts.contentLoading}</p>
  {:else if plan.items.length === 0}
    <p>{texts.tonightEmpty}</p>
  {:else}
    <ul data-testid="tonight">
      <li>{texts.tonightReviews(plan.reviews)}</li>
      <li>{texts.tonightNew(plan.fresh)}</li>
      <li>{texts.tonightMinutes(plan.minutes)}</li>
    </ul>
  {/if}
</section>
