<script lang="ts">
  import { db } from '../../db/db'
  import { t } from '../../texts'
  import { applyImport, summarize } from './import'
  import type { ExportFile } from './types'
  import { parseExport } from './validate'

  // Ordre imposé : valider → migrer ou refuser → confirmer → remplacer en une transaction.
  // `raw` : un proxy $state ne peut pas être cloné par IndexedDB.
  let pending = $state.raw<ExportFile | null>(null)
  let message = $state('')
  let input: HTMLInputElement | undefined = $state()

  async function onpick(event: Event) {
    const file = (event.currentTarget as HTMLInputElement).files?.[0]
    if (!file) return
    message = ''
    const result = parseExport(
      await file.text(),
      db.tables.map((table) => table.name)
    )
    if (result.ok) pending = result.file
    else message = t.importErrors[result.error]
    if (input) input.value = ''
  }

  async function confirm() {
    if (!pending) return
    try {
      await applyImport(db, pending)
      message = t.importDone
    } catch (e) {
      console.error(e)
      message = t.importFailed
    } finally {
      pending = null
    }
  }
</script>

<button type="button" onclick={() => input?.click()}>{t.importButton}</button>
<input
  bind:this={input}
  type="file"
  accept="application/json,.json"
  onchange={onpick}
  data-testid="import-input"
  hidden
/>

{#if pending}
  <section class="confirm" aria-labelledby="import-title">
    <h2 id="import-title">{t.importConfirmTitle}</h2>
    <p>{t.importConfirmBody(pending.exportedAt)}</p>
    <ul>
      {#each Object.entries(summarize(pending)) as [table, count] (table)}
        <li>{t.importRows(table, count)}</li>
      {/each}
    </ul>
    <button type="button" onclick={confirm}>{t.importConfirm}</button>
    <button type="button" class="secondary" onclick={() => (pending = null)}>
      {t.importCancel}
    </button>
  </section>
{/if}
{#if message}<p role="status">{message}</p>{/if}
