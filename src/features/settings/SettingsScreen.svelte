<script lang="ts">
  // Réglages (écran poussé), en sections repliables.
  import { liveQuery } from 'dexie'
  import type { Lang } from '../../content/types'
  import { db } from '../../db/db'
  import type { Texts } from '../../texts'
  import DataSection from './DataSection.svelte'
  import LangSection from './LangSection.svelte'
  import LearningSection from './LearningSection.svelte'
  import MicSection from './MicSection.svelte'
  import VoiceSection from './VoiceSection.svelte'

  let {
    lang,
    texts,
    systemLowMotion,
    onback,
    onplacement,
    ondemo
  }: {
    lang: Lang | null
    texts: Texts
    systemLowMotion: boolean
    onback: () => void
    onplacement: (lang: Lang) => void
    ondemo: () => void
  } = $props()

  const settings = liveQuery(() => db.settings.get('global'))
  const profile = $derived.by(() => {
    const l = lang
    return liveQuery(async () => (l ? ((await db.profiles.get(l)) ?? null) : null))
  })
</script>

<main class="page settings">
  <button type="button" class="secondary" onclick={onback}>{texts.backArrow}</button>
  <h1>{texts.settingsTitle}</h1>

  <details open>
    <summary>{texts.settingsLearning}</summary>
    {#if $profile}
      <LearningSection
        profile={$profile}
        {texts}
        onplacement={() => $profile && onplacement($profile.lang)}
      />
    {:else}
      <p class="muted">{texts.settingsNoProfile}</p>
    {/if}
  </details>

  <details>
    <summary>{texts.settingsLang}</summary>
    <LangSection {lang} {texts} />
  </details>

  <details>
    <summary>{texts.settingsVoice}</summary>
    {#key $profile?.lang}
      <VoiceSection
        profile={$profile ?? null}
        {texts}
        lowMotion={$settings?.lowMotion ?? false}
        {systemLowMotion}
      />
    {/key}
  </details>

  <details>
    <summary>{texts.settingsMic}</summary>
    <MicSection notice={$settings?.micNotice ?? null} {texts} />
  </details>

  <details>
    <summary>{texts.settingsData}</summary>
    <DataSection {ondemo} />
  </details>
</main>

<style>
  .settings details {
    border-top: 1px solid #d8b86a55;
    padding: 0.5rem 0;
  }
  .settings summary {
    min-height: 44px;
    display: flex;
    align-items: center;
    cursor: pointer;
    font-weight: 600;
  }
  .settings :global(label) {
    display: block;
    margin: 0.5rem 0;
  }
</style>
