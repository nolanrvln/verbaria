<script lang="ts">
  import { liveQuery } from 'dexie'
  import { LANGS, type Lang } from '../../content/types'
  import { db } from '../../db/db'
  import ExportReminder from '../../features/backup/ExportReminder.svelte'
  import CometButton from '../../features/session/CometButton.svelte'
  import { setActiveLang, startAsBeginner, type SessionMode } from '../../features/session/store'
  import TonightSummary from '../../features/session/TonightSummary.svelte'
  import { t } from '../../texts'

  let {
    onopendata,
    onstart,
    onplacement
  }: {
    onopendata: () => void
    onstart: (lang: Lang, mode?: SessionMode) => void
    onplacement: (lang: Lang) => void
  } = $props()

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
    <button type="button" class="secondary" onclick={() => onplacement(lang)}>
      {t.placementOffer}
    </button>
  {:else if lang && profile}
    {#key lang}
      <TonightSummary {lang} {profile} onstart={() => onstart(lang)} />
      <CometButton {lang} onstart={() => onstart(lang, 'comets')} />
    {/key}
    <button type="button" class="secondary" onclick={() => onplacement(lang)}>
      {t.placementRetake}
    </button>
  {/if}

  <button type="button" class="secondary" onclick={onopendata}>{t.openData}</button>
</main>
