<script lang="ts">
  import { onDestroy, onMount } from 'svelte'
  import { beginSession } from '../../app/session-lock.svelte'
  import { loadContent } from '../../content/load'
  import type { Lang } from '../../content/types'
  import { db } from '../../db/db'
  import { textsFor } from '../../texts'
  import { viewFor } from '../exercises/registry'
  import NoVoiceNotice from '../tts/NoVoiceNotice.svelte'
  import { speak, stop, useLang, voice } from '../tts/speech.svelte'
  import Feedback from './Feedback.svelte'
  import ProgressDots from './ProgressDots.svelte'
  import QuitDialog from './QuitDialog.svelte'
  import { SessionRun } from './run.svelte'
  import SessionSummary from './SessionSummary.svelte'
  import { EDITION, getProfile, prepareSession, recordAnswer, type SessionMode } from './store'
  import WordIntro from './WordIntro.svelte'

  let {
    lang,
    mode = 'daily',
    onexit,
    guardBack
  }: {
    lang: Lang
    mode?: SessionMode
    onexit: () => void
    /** Installe une garde sur le bouton retour d'Android ; renvoie de quoi la retirer. */
    guardBack?: (canLeave: () => boolean) => () => void
  } = $props()

  const texts = $derived(textsFor(EDITION[lang]))
  let run = $state<SessionRun | null>(null)
  let error = $state('')
  let quitting = $state(false)
  // L'indicateur « séance en cours » reste levé jusqu'à la sortie de l'écran (J0, R2)
  const release = beginSession()
  const canListen = $derived(voice.status !== 'none')

  onMount(async () => {
    try {
      const content = await loadContent(lang)
      const profile = await getProfile(db, lang)
      if (!profile) throw new Error('Profil introuvable')
      useLang(lang, profile.prefs)
      const { items, learnerLevel } = await prepareSession(db, content, profile, Date.now(), mode)
      run = new SessionRun(items, {
        content,
        rng: Math.random,
        clock: () => Date.now(),
        hasVoice: () => voice.status !== 'none',
        learnerLevel,
        save: (item, answer, now) => recordAnswer(db, content, item, answer, now)
      })
    } catch (e) {
      error = e instanceof Error ? e.message : String(e)
    }
  })

  onDestroy(() => {
    stop()
    release()
  })

  async function submit(submission: Parameters<SessionRun['submit']>[0]) {
    if (!run) return
    await run.submit(submission)
    if (canListen && run.question) void speak(run.question.speakText)
  }

  /** Vrai si l'on peut sortir tout de suite ; sinon, ouvre la confirmation. */
  function canLeave(): boolean {
    if (run && run.tally.answers > 0 && run.phase !== 'done') {
      quitting = true
      return false
    }
    return true
  }

  function askQuit() {
    if (canLeave()) onexit()
  }

  $effect(() => guardBack?.(canLeave))

  const View = $derived(run?.item ? viewFor(run.item.card.exercise) : undefined)
</script>

<main class="page session">
  <header class="session-bar">
    {#if run}
      <ProgressDots
        dots={run.dots}
        current={run.index}
        label={texts.progressLabel(Math.min(run.index + 1, run.queue.length), run.queue.length)}
      />
    {/if}
    <button type="button" class="secondary" onclick={askQuit}>{texts.quit}</button>
  </header>

  {#if quitting}
    <QuitDialog {texts} onconfirm={onexit} oncancel={() => (quitting = false)} />
  {/if}

  {#if error}
    <p role="alert">{error}</p>
  {:else if !run}
    <p class="muted">{texts.contentLoading}</p>
  {:else if run.phase === 'done'}
    <SessionSummary tally={run.tally} {texts} onhome={onexit} />
  {:else if run.phase === 'intro' && run.item}
    {#key run.index}
      <WordIntro word={run.item.word} {texts} {canListen} onnext={() => run?.understood()} />
    {/key}
  {:else if run.question && View}
    {#key run.index}
      <View
        question={run.question}
        {lang}
        {texts}
        {canListen}
        locked={run.phase === 'feedback' || run.busy}
        onsubmit={submit}
        onstart={() => run?.startTimer()}
      />
    {/key}
    {#if run.phase === 'feedback' && run.outcome}
      <Feedback outcome={run.outcome} question={run.question} {texts} onnext={() => run?.next()} />
    {/if}
  {/if}

  <!-- En bas : l'avis arrive quelques secondes après l'ouverture, sans décaler les boutons -->
  <NoVoiceNotice {lang} />
</main>
