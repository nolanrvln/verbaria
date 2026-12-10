<script lang="ts">
  // Test de niveau : QCM Reconnaître, deux tranches par niveau, arrêt à la première erreur.
  // Le placement n'est enregistré qu'à la confirmation ; aucune carte n'est créée ni supprimée.
  import { onMount } from 'svelte'
  import { loadContent, type LangContent } from '../../content/load'
  import type { Lang, Word, WordId } from '../../content/types'
  import { db } from '../../db/db'
  import type { Placement } from '../../db/types'
  import { textsFor } from '../../texts'
  import RecognizeView from '../exercises/recognize/RecognizeView.svelte'
  import { recognize, type RecognizeQuestion } from '../exercises/recognize/rules'
  import { EDITION, savePlacement } from '../session/store'
  import { answerTest, bandsOf, pickWord, placementOf, startTest, type Band } from './rules'

  let { lang, ondone }: { lang: Lang; ondone: () => void } = $props()

  const texts = $derived(textsFor(EDITION[lang]))
  let content = $state<LangContent | null>(null)
  let bands = $state<Band[]>([])
  let carded: ReadonlySet<WordId> = new Set()
  let progress = $state(startTest())
  let word = $state<Word | null>(null)
  let question = $state<RecognizeQuestion | null>(null)
  // Brut (pas de proxy) : il est enregistré tel quel dans IndexedDB
  let result = $state.raw<Placement | null>(null)
  let busy = $state(false)

  onMount(async () => {
    content = await loadContent(lang)
    const cards = await db.cards.where('lang').equals(lang).toArray()
    carded = new Set(cards.map((c) => c.wordId))
    bands = bandsOf(content.words)
    ask()
  })

  function ask() {
    if (!content) return
    word = pickWord(bands, progress, Math.random)
    if (word) {
      question = recognize.build(word, {
        content,
        rng: Math.random,
        hasVoice: false,
        learnerLevel: 'A1'
      })
      return
    }
    question = null
    result = placementOf(bands, progress.failed ?? 0, content.words, carded, Date.now())
  }

  function answer(input: string) {
    if (!word || !question) return
    progress = answerTest(
      bands,
      progress,
      word,
      recognize.grade(question, { input, hint: 0 }).verdict === 'ok'
    )
    ask()
  }

  async function confirm() {
    if (!result || busy) return
    busy = true
    await savePlacement(db, lang, result)
    ondone()
  }

  const startWord = $derived(
    result?.startWordId && content ? content.byId.get(result.startWordId) : undefined
  )
</script>

<main class="page placement">
  <h1>{texts.placementTitle}</h1>
  {#if !content}
    <p class="muted">{texts.contentLoading}</p>
  {:else if result}
    <p data-testid="placement-result" data-level={result.level} data-start={result.startWordId}>
      {startWord
        ? texts.placementResult(result.level, startWord.target[0] ?? '')
        : texts.placementAllKnown}
    </p>
    <div class="actions">
      <button type="button" disabled={busy} onclick={confirm}>{texts.placementConfirm}</button>
      <button type="button" class="secondary" onclick={ondone}>{texts.placementCancel}</button>
    </div>
  {:else if question}
    <p class="muted">{texts.placementIntro}</p>
    <p data-testid="placement-level">
      {texts.placementProgress(bands[progress.band]?.level ?? '')}
    </p>
    {#key question}
      <RecognizeView
        {question}
        {lang}
        {texts}
        locked={false}
        canListen={false}
        onsubmit={(s) => answer(s.input)}
      />
    {/key}
    <button type="button" class="secondary" onclick={ondone}>{texts.placementCancel}</button>
  {/if}
</main>
