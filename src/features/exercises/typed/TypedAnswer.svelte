<script lang="ts">
  // Saisie commune aux exercices écrits (Écrire, Phrase à trous, Dictée, Conjugaison) :
  // champ, barre d'accents, indice progressif, validation. L'énoncé arrive en `children`.
  import { onMount, tick, type Snippet } from 'svelte'
  import { LANG_INFO } from '../../../content/lang-info'
  import type { Lang } from '../../../content/types'
  import type { Hint } from '../../../db/types'
  import type { Texts } from '../../../texts'
  import type { Submission } from '../types'
  import AccentBar from './AccentBar.svelte'
  import { hintText } from './hint'

  let {
    solution,
    lang,
    texts,
    locked,
    onsubmit,
    children,
    withHint = true
  }: {
    solution: string
    lang: Lang
    texts: Texts
    locked: boolean
    onsubmit: (submission: Submission) => void
    children: Snippet
    withHint?: boolean
  } = $props()
  let input = $state('')
  let hint = $state<Hint>(0)
  let field = $state<HTMLInputElement>()

  onMount(() => field?.focus())

  function submit(e: SubmitEvent) {
    e.preventDefault()
    if (!locked && input.trim()) onsubmit({ input, hint })
  }

  function askHint() {
    if (hint < 2) hint = hint === 0 ? 1 : 2
    field?.focus()
  }

  async function insert(ch: string) {
    const el = field
    if (!el) return
    const start = el.selectionStart ?? input.length
    const end = el.selectionEnd ?? start
    input = input.slice(0, start) + ch + input.slice(end)
    await tick()
    el.focus()
    el.setSelectionRange(start + ch.length, start + ch.length)
  }
</script>

<form class="question" onsubmit={submit}>
  {@render children()}
  <label for="answer" class="visually-hidden">{texts.answerLabel}</label>
  <input
    id="answer"
    bind:this={field}
    bind:value={input}
    lang={LANG_INFO[lang].bcp47}
    type="text"
    autocomplete="off"
    autocapitalize="none"
    autocorrect="off"
    spellcheck="false"
    enterkeyhint="done"
    readonly={locked}
  />
  <AccentBar
    keys={LANG_INFO[lang].accents}
    label={texts.accentBar}
    disabled={locked}
    oninsert={insert}
  />
  {#if hint > 0}
    <p class="hint" aria-live="polite" lang={LANG_INFO[lang].bcp47}>
      {hintText(solution, hint)}
    </p>
  {/if}
  <div class="actions">
    {#if withHint}
      <button type="button" class="secondary" disabled={locked || hint >= 2} onclick={askHint}>
        {texts.hint}
      </button>
    {/if}
    <button type="submit" disabled={locked || !input.trim()}>{texts.validate}</button>
  </div>
</form>
