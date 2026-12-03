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
  import DataScreen from './screens/DataScreen.svelte'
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
    <SessionScreen lang={screen.lang} mode={screen.mode} onexit={nav.back} guardBack={nav.guard} />
  {/key}
{:else if screen?.screen === 'placement'}
  <PlacementScreen lang={screen.lang} ondone={nav.back} />
{:else if screen?.screen === 'demo'}
  <DemoScreen onback={nav.back} />
{:else if screen?.screen === 'settings'}
  <DataScreen onback={nav.back} ondemo={() => nav.push({ screen: 'demo' })} />
{:else}
  <div class="with-tabs">
    <TabHeader {lang} {texts} onsettings={() => nav.push({ screen: 'settings' })} />
    {#if nav.state.tab === 'sky'}
      <SkyTab {texts} />
    {:else if nav.state.tab === 'familiar'}
      <FamiliarTab {texts} />
    {:else if nav.state.tab === 'register'}
      <RegisterTab {lang} {texts} />
    {:else}
      <NightTab {lang} {texts} onstart={startSession} onplacement={openPlacement} />
    {/if}
  </div>
  <TabBar {texts} current={nav.state.tab} onselect={nav.selectTab} />
{/if}

<style>
  .with-tabs {
    padding-bottom: calc(72px + env(safe-area-inset-bottom));
  }
</style>
