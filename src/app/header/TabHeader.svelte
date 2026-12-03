<script lang="ts">
  // En-tête commun aux onglets : langue, série de nuits, (jetons en V2), réglages.
  import { liveQuery } from 'dexie'
  import type { Lang } from '../../content/types'
  import { db } from '../../db/db'
  import { setActiveLang } from '../../features/session/store'
  import { observedNights, streak } from '../../features/stats/nights'
  import type { Texts } from '../../texts'
  import LangPill from './LangPill.svelte'
  import MoonStreak from './MoonStreak.svelte'

  let { lang, texts, onsettings }: { lang: Lang | null; texts: Texts; onsettings: () => void } =
    $props()

  // La langue est lue hors de la requête, pour que Svelte la suive.
  const days = $derived.by(() => {
    const l = lang
    return liveQuery(async () => {
      if (!l) return 0
      const reviews = await db.reviews.where('lang').equals(l).toArray()
      return streak(observedNights(reviews, l), Date.now())
    })
  })
</script>

<header class="tab-header">
  <LangPill {lang} {texts} onchoose={(l) => setActiveLang(db, l)} />
  {#if lang}<MoonStreak days={$days ?? 0} {texts} />{/if}
  <!-- Les jetons (V2) prendront place ici, entre la série et la roue. -->
  <button
    type="button"
    class="secondary gear"
    data-testid="open-settings"
    aria-label={texts.settingsOpen}
    onclick={onsettings}
  >
    ⚙
  </button>
</header>

<style>
  .tab-header {
    position: sticky;
    top: 0;
    z-index: 8;
    background: #0e1a33;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    max-width: 40rem;
    margin: 0 auto;
    padding: max(0.5rem, env(safe-area-inset-top)) 1rem 0;
  }
  .gear {
    margin-left: auto;
    justify-content: center;
    min-width: 44px;
    font-size: 1.25rem;
    padding: 0;
  }
</style>
