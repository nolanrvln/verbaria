<script lang="ts">
  // Onglet Registre : statistiques de la langue active.
  import type { Lang } from '../../content/types'
  import { db } from '../../db/db'
  import type { Texts } from '../../texts'
  import DailyChart from './DailyChart.svelte'
  import FunnelList from './FunnelList.svelte'
  import { loadRegister, type RegisterData } from './load'

  let { lang, texts, active }: { lang: Lang | null; texts: Texts; active: boolean } = $props()

  let data = $state<RegisterData | null>(null)
  let shownLang: Lang | null = null

  // Rechargé à chaque affichage ; l'ancien contenu reste en place pendant le calcul,
  // pour garder la position de défilement.
  $effect(() => {
    const l = lang
    if (!active) return
    if (l !== shownLang) data = null
    shownLang = l
    if (!l) return
    let alive = true
    void loadRegister(db, l, Date.now()).then((d) => {
      if (alive) data = d
    })
    return () => {
      alive = false
    }
  })
</script>

<main class="page register">
  <h1>{texts.tabNames.register}</h1>
  {#if !lang}
    <p class="muted">{texts.registerNoLang}</p>
  {:else if !data}
    <p class="muted">{texts.contentLoading}</p>
  {:else}
    <section aria-labelledby="register-summary">
      <h2 id="register-summary">{texts.registerSummary}</h2>
      <dl data-testid="register-summary">
        <dt>{texts.registerToday}</dt>
        <dd>{data.summary.today}</dd>
        <dt>{texts.registerRate}</dt>
        <dd>
          {data.summary.rate30 === null
            ? texts.registerRateNone
            : texts.formatPercent(data.summary.rate30)}
        </dd>
        <dt>{texts.registerTotal}</dt>
        <dd>{data.summary.total}</dd>
        <dt>{texts.registerNext7}</dt>
        <dd>{data.summary.next7} ({texts.registerTomorrow(data.summary.tomorrow)})</dd>
      </dl>
    </section>
    <section aria-labelledby="register-details">
      <h2 id="register-details">{texts.registerDetails}</h2>
      <DailyChart days={data.days} {texts} />
      <FunnelList funnel={data.funnel} {texts} />
    </section>
  {/if}
</main>
