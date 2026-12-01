<script lang="ts">
  // Résumé de la séance du soir (révisions, mots nouveaux, durée) et bouton Commencer.
  import { loadContent } from '../../content/load'
  import type { Lang } from '../../content/types'
  import { db } from '../../db/db'
  import type { ProfileRow } from '../../db/types'
  import { textsFor } from '../../texts'
  import { EDITION, prepareSession, type Prepared } from './store'

  let { lang, profile, onstart }: { lang: Lang; profile: ProfileRow; onstart: () => void } =
    $props()

  const texts = $derived(textsFor(EDITION[lang]))
  let plan = $state<Prepared | null>(null)

  $effect(() => {
    let alive = true
    plan = null
    void loadContent(lang)
      .then((content) => prepareSession(db, content, profile, Date.now()))
      .then((p) => {
        if (alive) plan = p
      })
    return () => {
      alive = false
    }
  })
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
    <button type="button" onclick={onstart}>{texts.start}</button>
  {/if}
</section>
