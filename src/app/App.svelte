<script lang="ts">
  import { liveQuery } from 'dexie'
  import { onMount } from 'svelte'
  import { db } from '../db/db'
  import { boot } from './boot'
  import Fallback from './Fallback.svelte'
  import Loading from './Loading.svelte'
  import UpdateBanner from './UpdateBanner.svelte'
  import TabBar from './TabBar.svelte'
  import { nav, startNav } from './nav/router.svelte'
  import { TABS, type Tab } from './nav/stack'
  import SettingsScreen from '../features/settings/SettingsScreen.svelte'
  import TabHeader from './header/TabHeader.svelte'
  import SessionScreen from '../features/session/SessionScreen.svelte'
  import { EDITION, type SessionMode } from '../features/session/store'
  import PlacementScreen from '../features/placement/PlacementScreen.svelte'
  import DemoScreen from '../features/demo/DemoScreen.svelte'
  import SkyTab from '../features/sky/SkyTab.svelte'
  import FamiliarTab from '../features/familiar/FamiliarTab.svelte'
  import RegisterTab from '../features/stats/RegisterTab.svelte'
  import NightTab from '../features/night/NightTab.svelte'
  import type { Lang } from '../content/types'
  import { textsFor } from '../texts'

  type Status = 'loading' | 'ready' | 'failed'
  let status = $state<Status>('loading')
  let error = $state('')

  const settings = liveQuery(() => db.settings.get('global'))
  const lang = $derived($settings?.activeLang ?? null)
  const texts = $derived(textsFor(lang ? EDITION[lang] : 'uranographia'))
  const screen = $derived(nav.top)
  /** Onglet affiché (aucun écran poussé par-dessus). */
  const isActive = (tab: Tab) => screen === null && nav.state.tab === tab

  // Animations réduites (invariant 7) : réglage de l'appli ou réglage du système.
  const reduceQuery =
    typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
  let systemLowMotion = $state(reduceQuery?.matches ?? false)
  $effect(() => {
    if (!reduceQuery) return
    const update = () => (systemLowMotion = reduceQuery.matches)
    reduceQuery.addEventListener('change', update)
    return () => reduceQuery.removeEventListener('change', update)
  })
  const lowMotion = $derived(Boolean($settings?.lowMotion) || systemLowMotion)
  $effect(() => {
    document.documentElement.classList.toggle('low-motion', lowMotion)
  })

  const startSession = (l: Lang, mode: SessionMode = 'daily') =>
    nav.push({ screen: 'session', lang: l, mode })
  const openPlacement = (l: Lang) => nav.push({ screen: 'placement', lang: l })

  async function start() {
    status = 'loading'
    try {
      await boot(db)
      status = 'ready'
    } catch (e) {
      console.error(e)
      error = e instanceof Error ? `${e.name} : ${e.message}` : String(e)
      status = 'failed'
    }
  }

  onMount(() => {
    startNav()
    void start()
  })
</script>

<UpdateBanner />

{#if status === 'loading'}
  <Loading />
{:else if status === 'failed'}
  <Fallback {error} onretry={start} />
{:else if screen?.screen === 'session'}
  {#key screen}
    <SessionScreen
      lang={screen.lang}
      mode={screen.mode}
      {lowMotion}
      onexit={nav.back}
      guardBack={nav.guard}
    />
  {/key}
{:else if screen?.screen === 'placement'}
  <PlacementScreen lang={screen.lang} ondone={nav.back} />
{:else if screen?.screen === 'demo'}
  <DemoScreen onback={nav.back} />
{:else if screen?.screen === 'settings'}
  <SettingsScreen
    {lang}
    {texts}
    {systemLowMotion}
    onback={nav.back}
    onplacement={openPlacement}
    ondemo={() => nav.push({ screen: 'demo' })}
  />
{/if}

<!-- Les onglets restent montés (masqués) sous les écrans poussés et entre eux : chacun
     garde son contenu, ses sections ouvertes et sa position de défilement. -->
{#if status === 'ready'}
  <div class="with-tabs" hidden={screen !== null}>
    <TabHeader {lang} {texts} onsettings={() => nav.push({ screen: 'settings' })} />
    {#each TABS as tab (tab)}
      <div hidden={tab !== nav.state.tab}>
        {#if tab === 'sky'}
          <SkyTab {texts} />
        {:else if tab === 'familiar'}
          <FamiliarTab {lang} {texts} active={isActive(tab)} {lowMotion} />
        {:else if tab === 'register'}
          <RegisterTab {lang} {texts} active={isActive(tab)} />
        {:else}
          <NightTab
            {lang}
            {texts}
            active={isActive(tab)}
            {lowMotion}
            onstart={startSession}
            onplacement={openPlacement}
          />
        {/if}
      </div>
    {/each}
  </div>
  {#if !screen}<TabBar {texts} current={nav.state.tab} onselect={nav.selectTab} />{/if}
{/if}

<style>
  :global(.low-motion *),
  :global(.low-motion *::before),
  :global(.low-motion *::after) {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
  .with-tabs {
    padding-bottom: calc(72px + env(safe-area-inset-bottom));
  }
</style>
