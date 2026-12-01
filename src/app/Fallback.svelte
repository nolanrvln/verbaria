<script lang="ts">
  import { exportRaw } from '../features/backup/actions'
  import { t } from '../texts'

  let { error, onretry }: { error: string; onretry: () => void } = $props()
  let message = $state('')

  async function save() {
    try {
      const outcome = await exportRaw()
      message = outcome === 'cancelled' ? t.exportCancelled : t.exportDownloaded
    } catch (e) {
      console.error(e)
      message = t.exportFailed
    }
  }
</script>

<main class="page" role="alert">
  <h1>{t.fallbackTitle}</h1>
  <p>{t.fallbackBody}</p>
  <div class="actions">
    <button type="button" onclick={save}>{t.fallbackExport}</button>
    <button type="button" class="secondary" onclick={onretry}>{t.fallbackRetry}</button>
  </div>
  {#if message}<p role="status">{message}</p>{/if}
  <details>
    <summary>{t.fallbackDetails}</summary>
    <pre>{error}</pre>
  </details>
</main>
