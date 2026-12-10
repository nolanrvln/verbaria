<script lang="ts">
  // Onglet Nuit (accueil) : familier, conseil, séance du soir, aperçu du ciel, dernier mot,
  // et le bouton Commencer au-dessus des onglets.
  import { liveQuery } from 'dexie'
  import { LANGS, type Lang } from '../../content/types'
  import { db } from '../../db/db'
  import type { ProfileRow } from '../../db/types'
  import type { Texts } from '../../texts'
  import ExportReminder from '../backup/ExportReminder.svelte'
  import { setActiveLang, startAsBeginner, type SessionMode } from '../session/store'
  import TonightSummary from '../session/TonightSummary.svelte'
  import { useLang, voice } from '../tts/speech.svelte'
  import { dismissedTips, dismissTip } from './dismissed.svelte'
  import FirstOpening from '../familiar/FirstOpening.svelte'
  import FamiliarSlot from './FamiliarSlot.svelte'
  import LastWord from './LastWord.svelte'
  import { loadNight, type NightData } from './load'
  import SkyPreview from './SkyPreview.svelte'
  import StartBar from './StartBar.svelte'
  import TipCard from './TipCard.svelte'
  import { pickTip, type TipId } from './tips'

  let {
    lang,
    texts,
    active,
    lowMotion,
    onstart,
    onplacement
  }: {
    lang: Lang | null
    texts: Texts
    /** Onglet affiché : la Nuit se recharge à chaque retour (après une séance). */
    active: boolean
    lowMotion: boolean
    onstart: (lang: Lang, mode?: SessionMode) => void
    onplacement: (lang: Lang) => void
  } = $props()

  const profiles = liveQuery(() => db.profiles.toArray())
  const profile = $derived<ProfileRow | undefined>(
    lang ? ($profiles ?? []).find((p) => p.lang === lang) : undefined
  )
  const familiars = liveQuery(() => db.familiars.toArray())
  const familiar = $derived(lang ? ($familiars ?? []).find((f) => f.lang === lang) : undefined)
  let data = $state<NightData | null>(null)
  let shownLang: Lang | null = null

  $effect(() => {
    const p = profile
    void familiar // recharge après l'éveil ou un renommage
    if (!active) return
    if (p?.lang !== shownLang) data = null
    shownLang = p?.lang ?? null
    if (!p) return
    let alive = true
    useLang(p.lang, p.prefs)
    void loadNight(db, p, Date.now()).then((d) => {
      if (alive) data = d
    })
    return () => {
      alive = false
    }
  })

  const tip = $derived(
    profile && data
      ? pickTip(
          {
            placement: profile.placement?.source ?? null,
            started: data.sky.discovered,
            comets: data.sky.comets,
            evolutionNear: data.familiar?.near ?? false,
            noVoice: voice.status === 'none'
          },
          dismissedTips(profile.lang),
          Date.now()
        )
      : null
  )

  function act(l: Lang, t: TipId) {
    if (t === 'placement') onplacement(l)
    else if (t === 'comets') onstart(l, 'comets')
  }
</script>

<main class="page night">
  <ExportReminder />
  <h1 class="visually-hidden">{texts.tabNames.night}</h1>

  {#if !lang}
    <p>{texts.homeTagline}</p>
    <fieldset class="langs">
      <legend>{texts.langLabel}</legend>
      {#each LANGS as l (l)}
        <label>
          <input type="radio" name="lang" value={l} onchange={() => setActiveLang(db, l)} />
          {texts.langNames[l]}
        </label>
      {/each}
    </fieldset>
  {:else if $profiles && $familiars && !familiar}
    {#key lang}
      <FirstOpening {lang} {texts} hasProfile={!!profile} {lowMotion} />
    {/key}
  {:else if $profiles && !profile}
    <p class="muted">{texts.beginnerNote}</p>
    <div class="actions">
      <button type="button" onclick={() => startAsBeginner(db, lang, Date.now())}>
        {texts.beginner}
      </button>
      <button type="button" class="secondary" onclick={() => onplacement(lang)}>
        {texts.placementOffer}
      </button>
    </div>
  {:else if profile}
    <FamiliarSlot
      {texts}
      familiar={data?.familiar ?? null}
      complete={data?.sky.complete ?? 0}
      total={data?.sky.constellations ?? 0}
      {lowMotion}
    />
    {#if tip}
      <TipCard
        {tip}
        {texts}
        onaction={(t) => act(profile.lang, t)}
        ondismiss={() => dismissTip(profile.lang, tip, Date.now())}
      />
    {/if}
    <TonightSummary plan={data?.plan ?? null} {texts} />
    {#if data}
      <SkyPreview sky={data.sky} {texts} />
      {#if data.lastWord}<LastWord word={data.lastWord} {texts} />{/if}
      <StartBar
        {texts}
        canStart={data.plan.items.length > 0}
        comets={data.sky.comets}
        onstart={() => onstart(profile.lang)}
        oncomets={() => onstart(profile.lang, 'comets')}
      />
    {/if}
  {/if}
</main>

<style>
  .night {
    display: grid;
    gap: 1rem;
    padding-bottom: 5rem;
  }
</style>
