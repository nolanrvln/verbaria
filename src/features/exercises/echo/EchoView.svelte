<script lang="ts">
  // Répétition : la phrase est lue (ou affichée sans voix), puis l'élève la redit au micro.
  // Sans réseau, sans reconnaissance, micro refusé ou avis décliné : auto-évaluation.
  // Aucun cas d'erreur ne bloque : il mène à « Réessayer » ou à l'auto-évaluation.
  import { onDestroy, onMount } from 'svelte'
  import { LANG_INFO } from '../../../content/lang-info'
  import { db } from '../../../db/db'
  import { markMicDenied, micDenied, readMicNotice, saveMicNotice } from '../../speech/mic-consent'
  import {
    listen,
    ListenError,
    recognizerClass,
    speechMode,
    type ListenFailure,
    type Listening,
    type SpeechMode
  } from '../../speech/recognition'
  import ListenButton from '../../tts/ListenButton.svelte'
  import { speak } from '../../tts/speech.svelte'
  import type { QuestionProps } from '../registry'
  import type { EchoQuestion } from './rules'
  import SelfRate from './SelfRate.svelte'

  let { question, lang, texts, locked, canListen, onsubmit }: QuestionProps<EchoQuestion> = $props()
  type Step = 'ready' | 'notice' | 'listening' | 'retry' | 'self'
  let step = $state<Step>('ready')
  let failure = $state<ListenFailure | null>(null)
  let mode: SpeechMode = 'self'
  let current: Listening | null = null
  const bcp47 = $derived(LANG_INFO[lang].bcp47)
  const Rec = recognizerClass()

  onMount(async () => {
    if (canListen) void speak(question.speakText)
    mode = await speechMode(Rec, bcp47, navigator.onLine)
    const notice = await readMicNotice(db)
    if (mode === 'self' || micDenied() || (mode === 'online' && notice === 'declined')) {
      step = 'self'
    }
  })

  onDestroy(() => current?.stop())

  async function speakNow() {
    if (mode === 'online' && (await readMicNotice(db)) === null) step = 'notice'
    else start()
  }

  async function answerNotice(choice: 'accepted' | 'declined') {
    await saveMicNotice(db, choice)
    if (choice === 'accepted') start()
    else step = 'self'
  }

  async function start() {
    if (!Rec) return (step = 'self')
    step = 'listening'
    failure = null
    current = listen(Rec, { lang: bcp47, local: mode === 'local' })
    try {
      const heard = await current
      onsubmit({ input: heard[0] ?? '', alternatives: heard.slice(1), hint: 0 })
    } catch (e) {
      failure = e instanceof ListenError ? e.failure : 'failed'
      if (failure === 'denied') markMicDenied()
      // Rien entendu (ou coupure d'Android) : on peut réessayer ; sinon auto-évaluation
      step = failure === 'no-speech' ? 'retry' : 'self'
    } finally {
      current = null
    }
  }
</script>

<section class="question echo" aria-labelledby="q-prompt">
  <p id="q-prompt" class="muted">{canListen ? texts.echoAsk : texts.echoRead}</p>
  {#if canListen}
    <ListenButton text={question.speakText} label={texts.listenAgain} />
  {/if}
  {#if !canListen || step === 'self' || locked}
    <p class="prompt sentence" lang={bcp47}>{question.sentence}</p>
  {/if}
  <p class="muted translation">{question.translation}</p>

  {#if failure}<p role="alert">{texts.listenFailures[failure]}</p>{/if}

  {#if step === 'notice'}
    <div class="notice" role="dialog" aria-labelledby="mic-title">
      <p id="mic-title"><strong>{texts.micNoticeTitle}</strong></p>
      <p>{texts.micNoticeBody}</p>
      <div class="actions">
        <button type="button" onclick={() => answerNotice('accepted')}>{texts.micAccept}</button>
        <button type="button" class="secondary" onclick={() => answerNotice('declined')}>
          {texts.micDecline}
        </button>
      </div>
    </div>
  {:else if step === 'listening'}
    <p aria-live="polite">{texts.listening}</p>
    <button type="button" class="secondary" onclick={() => current?.stop()}>
      {texts.stopListening}
    </button>
  {:else if step === 'self'}
    <SelfRate {texts} {locked} onrate={(v) => onsubmit({ input: '', hint: 0, selfVerdict: v })} />
  {:else}
    <div class="actions">
      <button type="button" disabled={locked} onclick={speakNow}>
        {step === 'retry' ? texts.retry : texts.speakNow}
      </button>
      {#if step === 'retry'}
        <button type="button" class="secondary" onclick={() => (step = 'self')}>
          {texts.selfInstead}
        </button>
      {/if}
    </div>
  {/if}
</section>
