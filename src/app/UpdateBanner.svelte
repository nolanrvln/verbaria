<script lang="ts">
  import { useRegisterSW } from 'virtual:pwa-register/svelte'
  import { t } from '../texts'
  import { sessionLock } from './session-lock.svelte'

  const HOUR = 60 * 60 * 1000

  // Mode « prompt » : la nouvelle version attend l'accord de l'élève, jamais de rechargement seul.
  const { needRefresh, offlineReady, updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (registration) setInterval(() => void registration.update(), HOUR)
    },
    onRegisterError(error: unknown) {
      console.error(error)
    }
  })
</script>

{#if $needRefresh}
  <div class="banner" role="status">
    <span>{t.updateAvailable}</span>
    {#if sessionLock.active}
      <span>{t.updateBlocked}</span>
    {:else}
      <button type="button" onclick={() => updateServiceWorker(true)}>{t.updateApply}</button>
    {/if}
    <button type="button" class="secondary" onclick={() => needRefresh.set(false)}>
      {t.updateLater}
    </button>
  </div>
{:else if $offlineReady}
  <div class="banner" role="status">
    <span>{t.offlineReady}</span>
    <button type="button" class="secondary" onclick={() => offlineReady.set(false)}>
      {t.dismiss}
    </button>
  </div>
{/if}
