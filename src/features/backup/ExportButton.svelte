<script lang="ts">
  import { db } from '../../db/db'
  import { t } from '../../texts'
  import { exportNow } from './actions'

  let { label = t.exportButton }: { label?: string } = $props()
  let busy = $state(false)
  let message = $state('')

  const MESSAGES = {
    shared: t.exportShared,
    downloaded: t.exportDownloaded,
    cancelled: t.exportCancelled
  } as const

  async function run() {
    busy = true
    try {
      message = MESSAGES[await exportNow(db)]
    } catch (e) {
      console.error(e)
      message = t.exportFailed
    } finally {
      busy = false
    }
  }
</script>

<button type="button" onclick={run} disabled={busy}>{label}</button>
{#if message}<p role="status">{message}</p>{/if}
