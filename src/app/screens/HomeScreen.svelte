<script lang="ts">
  import { liveQuery } from 'dexie'
  import { LANGS, type Lang } from '../../content/types'
  import { db } from '../../db/db'
  import ExportReminder from '../../features/backup/ExportReminder.svelte'
  import { setActiveLang, startAsBeginner } from '../../features/session/store'
  import TonightSummary from '../../features/session/TonightSummary.svelte'
  import { t } from '../../texts'

  let { onopendata, onstart }: { onopendata: () => void; onstart: (lang: Lang) => void } = $props()

  const settings = liveQuery(() => db.settings.get('global'))
  const profiles = liveQuery(() => db.profiles.toArray())

  const lang = $derived($settings?.activeLang ?? null)
  const profile = $derived(lang ? ($profiles ?? []).find((p) => p.lang === lang) : undefined)
</script>

<main class="page">
  <ExportReminder />
  <h1>{t.homeTitle}</h1>
  <p>{t.homeTagline}</p>

  <fieldset class="langs">
    <legend>{t.langLabel}</legend>
    {#each LANGS as l (l)}
      <label>
        <input
          type="radio"
          name="lang"
          value={l}
          checked={lang === l}
          onchange={() => setActiveLang(db, l)}
        />
        {t.langNames[l]}
      </label>
    {/each}
  </fieldset>

  {#if lang && $profiles && !profile}
    <p class="muted">{t.beginnerNote}</p>
    <button type="button" onclick={() => startAsBeginner(db, lang, Date.now())}>
      {t.beginner}
    </button>
  {:else if lang && profile}
    {#key lang}
      <TonightSummary {lang} {profile} onstart={() => onstart(lang)} />
    {/key}
  {/if}

  <button type="button" class="secondary" onclick={onopendata}>{t.openData}</button>
</main>
