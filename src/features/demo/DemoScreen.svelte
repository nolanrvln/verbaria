<script lang="ts">
  // « Essayer les exercices » : pour tester la voix, le micro et le clavier sur téléphone
  // sans attendre des jours. Aucune réponse n'est enregistrée.
  import { liveQuery } from 'dexie'
  import { onDestroy } from 'svelte'
  import { loadContent, type LangContent } from '../../content/load'
  import type { Lang } from '../../content/types'
  import { db } from '../../db/db'
  import type { Exercise } from '../../db/types'
  import { textsFor } from '../../texts'
  import { viewFor } from '../exercises/registry'
  import type { BaseQuestion, Submission } from '../exercises/types'
  import Feedback from '../session/Feedback.svelte'
  import type { Outcome } from '../session/run.svelte'
  import { EDITION } from '../session/store'
  import { EX } from '../srs/exercises'
  import { stop, useLang, voice } from '../tts/speech.svelte'
  import { demoOutcome, demoQuestion } from './demo'

  let { onback }: { onback: () => void } = $props()

  const settings = liveQuery(() => db.settings.get('global'))
  const lang = $derived<Lang | null>($settings?.activeLang ?? null)
  const texts = $derived(textsFor(lang ? EDITION[lang] : 'uranographia'))
  const EXERCISES = Object.values(EX) as Exercise[]

  let content = $state<LangContent | null>(null)
  let exercise = $state<Exercise>(EX.recognize)
  let question = $state<BaseQuestion | null>(null)
  let outcome = $state<Outcome | null>(null)
  let round = $state(0)
  let error = $state('')
  let askedAt = 0
  const canListen = $derived(voice.status !== 'none')

  $effect(() => {
    if (!lang) return
    const current = lang
    void db.profiles.get(current).then((p) => useLang(current, p?.prefs))
    error = ''
    loadContent(lang)
      .then((c) => {
        content = c
        draw()
      })
      .catch((e: unknown) => (error = e instanceof Error ? e.message : String(e)))
  })

  onDestroy(stop)

  function draw() {
    if (!content) return
    outcome = null
    question = demoQuestion(content, exercise, Math.random, voice.status !== 'none')
    askedAt = Date.now()
    round++
  }

  function choose(ex: Exercise) {
    exercise = ex
    draw()
  }

  function submit(submission: Submission) {
    if (!question || outcome) return
    outcome = demoOutcome(exercise, question, submission, Date.now() - askedAt)
  }

  const View = $derived(viewFor(exercise))
</script>

<main class="page demo">
  <button type="button" class="secondary" onclick={onback}>{texts.back}</button>
  <h1>{texts.demoTitle}</h1>
  <p class="muted">{texts.demoIntro}</p>

  {#if !lang}
    <p>{texts.demoNoLang}</p>
  {:else}
    <div class="choices demo-tabs" role="tablist">
      {#each EXERCISES as ex (ex)}
        <button
          type="button"
          role="tab"
          class="secondary"
          aria-selected={ex === exercise}
          data-exercise={ex}
          onclick={() => choose(ex)}
        >
          {texts.exerciseNames[ex]}
        </button>
      {/each}
    </div>

    {#if error}
      <p role="alert">{error}</p>
    {:else if !content}
      <p class="muted">{texts.contentLoading}</p>
    {:else if !question || !View}
      <p>{texts.demoNone}</p>
    {:else}
      {#key round}
        <View
          {question}
          {lang}
          {texts}
          {canListen}
          locked={outcome !== null}
          onsubmit={submit}
          onstart={() => (askedAt = Date.now())}
        />
      {/key}
      {#if outcome}
        <Feedback {outcome} {question} {texts} onnext={draw} />
      {:else}
        <button type="button" class="secondary" onclick={draw}>{texts.demoOther}</button>
      {/if}
    {/if}
  {/if}
</main>
