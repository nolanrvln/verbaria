<script lang="ts">
  import { liveQuery } from 'dexie'
  import { db } from '../../db/db'
  import { t } from '../../texts'
  import ExportButton from './ExportButton.svelte'
  import { shouldRemindExport, usageDaysSinceExport } from './reminder'

  const meta = liveQuery(() => db.meta.get('app'))
</script>

{#if $meta && shouldRemindExport($meta)}
  <aside class="banner" role="note">
    <span>{t.exportReminder(usageDaysSinceExport($meta))}</span>
    <ExportButton label={t.exportReminderAction} />
  </aside>
{/if}
