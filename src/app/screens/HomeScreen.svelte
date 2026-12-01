<script lang="ts">
  import ExportReminder from '../../features/backup/ExportReminder.svelte'
  import { t } from '../../texts'

  let { onopendata }: { onopendata: () => void } = $props()
</script>

<main class="page">
  <ExportReminder />
  <h1>{t.homeTitle}</h1>
  <p>{t.homeTagline}</p>
  <button type="button" disabled>{t.start}</button>
  <p class="muted">{t.homeComingSoon}</p>
  <button type="button" class="secondary" onclick={onopendata}>{t.openData}</button>
</main>
