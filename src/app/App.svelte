<script lang="ts">
  import { onMount } from 'svelte'
  import { db } from '../db/db'
  import { boot } from './boot'
  import Fallback from './Fallback.svelte'
  import Loading from './Loading.svelte'
  import UpdateBanner from './UpdateBanner.svelte'
  import DataScreen from './screens/DataScreen.svelte'
  import HomeScreen from './screens/HomeScreen.svelte'
  import SessionScreen from '../features/session/SessionScreen.svelte'
  import type { Lang } from '../content/types'

  type Status = 'loading' | 'ready' | 'failed'
  let status = $state<Status>('loading')
  let error = $state('')
  let screen = $state<'home' | 'data' | 'session'>('home')
  let sessionLang = $state<Lang>('es')

  function startSession(lang: Lang) {
    sessionLang = lang
    screen = 'session'
  }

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

  onMount(start)
</script>

<UpdateBanner />

{#if status === 'loading'}
  <Loading />
{:else if status === 'failed'}
  <Fallback {error} onretry={start} />
{:else if screen === 'home'}
  <HomeScreen onopendata={() => (screen = 'data')} onstart={startSession} />
{:else if screen === 'session'}
  <SessionScreen lang={sessionLang} onexit={() => (screen = 'home')} />
{:else}
  <DataScreen onback={() => (screen = 'home')} />
{/if}
