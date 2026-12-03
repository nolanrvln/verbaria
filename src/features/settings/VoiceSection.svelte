<script lang="ts">
  // Voix de la langue (★ = naturelle), vitesse, essai d'écoute, animations réduites.
  import { onMount } from 'svelte'
  import { db } from '../../db/db'
  import type { ProfileRow } from '../../db/types'
  import type { Texts } from '../../texts'
  import { SPEED_LIMITS } from '../srs/queue'
  import { setSpeed, setVoice, speak, useLang, voicesFor } from '../tts/speech.svelte'
  import { savePrefs, setLowMotion } from './store'

  let {
    profile,
    texts,
    lowMotion,
    systemLowMotion
  }: {
    profile: ProfileRow | null
    texts: Texts
    lowMotion: boolean
    systemLowMotion: boolean
  } = $props()

  let voices = $state<{ name: string; natural: boolean }[]>([])

  onMount(() => {
    if (profile) useLang(profile.lang, profile.prefs)
    const refresh = () => {
      if (profile) voices = voicesFor(profile.lang)
    }
    refresh()
    if (!('speechSynthesis' in window)) return
    speechSynthesis.addEventListener?.('voiceschanged', refresh)
    return () => speechSynthesis.removeEventListener?.('voiceschanged', refresh)
  })

  async function chooseVoice(e: Event) {
    if (!profile) return
    const name = (e.currentTarget as HTMLSelectElement).value || null
    setVoice(name)
    await savePrefs(db, profile.lang, { voice: name })
  }

  async function chooseSpeed(e: Event) {
    if (!profile) return
    const prefs = await savePrefs(db, profile.lang, {
      speed: Number((e.currentTarget as HTMLInputElement).value)
    })
    if (prefs) setSpeed(prefs.speed)
  }
</script>

{#if profile}
  {#if voices.length === 0}
    <p class="muted">{texts.settingsVoiceNone}</p>
  {:else}
    <label>
      {texts.settingsVoiceChoice}
      <select data-testid="voice" value={profile.prefs.voice ?? ''} onchange={chooseVoice}>
        <option value="">{texts.settingsVoiceAuto}</option>
        {#each voices as v (v.name)}
          <option value={v.name}>
            {v.natural ? texts.settingsVoiceNatural(v.name) : v.name}
          </option>
        {/each}
      </select>
    </label>
  {/if}
  <label>
    {texts.settingsSpeed} ({texts.formatSpeed(profile.prefs.speed)})
    <input
      type="range"
      data-testid="speed"
      min={SPEED_LIMITS.min}
      max={SPEED_LIMITS.max}
      step={SPEED_LIMITS.step}
      value={profile.prefs.speed}
      onchange={chooseSpeed}
    />
  </label>
  {#if voices.length > 0}
    <button
      type="button"
      class="secondary"
      onclick={() => void speak(texts.voiceSample[profile.lang])}
    >
      {texts.settingsTry}
    </button>
  {/if}
{:else}
  <p class="muted">{texts.settingsNoProfile}</p>
{/if}
<label class="check">
  <input
    type="checkbox"
    data-testid="low-motion"
    checked={lowMotion}
    onchange={(e) => setLowMotion(db, e.currentTarget.checked)}
  />
  {texts.settingsLowMotion}
</label>
{#if systemLowMotion}<p class="muted">{texts.settingsLowMotionSystem}</p>{/if}
