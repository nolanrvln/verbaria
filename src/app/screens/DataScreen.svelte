<script lang="ts">
  import { liveQuery } from 'dexie'
  import { db } from '../../db/db'
  import { SCHEMA_VERSION } from '../../db/migrations'
  import ExportButton from '../../features/backup/ExportButton.svelte'
  import ImportPanel from '../../features/backup/ImportPanel.svelte'
  import { t } from '../../texts'

  let { onback, ondemo }: { onback: () => void; ondemo: () => void } = $props()

  const meta = liveQuery(() => db.meta.get('app'))

  const persistedLabel = (value: boolean | null | undefined) =>
    value === true ? t.persistentYes : value === false ? t.persistentNo : t.persistentUnknown
</script>

<main class="page">
  <button type="button" class="secondary" onclick={onback}>{t.back}</button>
  <h1>{t.dataTitle}</h1>
  <p>{t.dataIntro}</p>

  <dl>
    <dt>{t.persistentStorage}</dt>
    <dd data-testid="persisted">{persistedLabel($meta?.persisted)}</dd>
    <dt>{t.lastExport}</dt>
    <dd data-testid="last-export">
      {$meta?.lastExportAt ? t.formatDate($meta.lastExportAt) : t.neverExported}
    </dd>
    <dt>{t.appVersion}</dt>
    <dd>{__APP_VERSION__}</dd>
    <dt>{t.schemaVersion}</dt>
    <dd>{SCHEMA_VERSION}</dd>
  </dl>

  <div class="actions">
    <ExportButton />
    <ImportPanel />
  </div>

  <button type="button" class="secondary" data-testid="open-demo" onclick={ondemo}>
    {t.demoOpen}
  </button>
</main>
