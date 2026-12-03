<script lang="ts">
  // Dictée : lecture à l'affichage, puis le chronomètre part (onstart). Sans voix, la
  // question construite est un « Écrire » et s'affiche comme tel.
  import { onMount } from 'svelte'
  import ListenButton from '../../tts/ListenButton.svelte'
  import { speak } from '../../tts/speech.svelte'
  import type { QuestionProps } from '../registry'
  import TypedAnswer from '../typed/TypedAnswer.svelte'
  import WriteView from '../write/WriteView.svelte'
  import { isPosedAsWrite, type DictationOrWrite } from './rules'

  let props: QuestionProps<DictationOrWrite> = $props()
  const { question, lang, texts, locked, onsubmit } = $derived(props)

  onMount(() => {
    if (isPosedAsWrite(props.question)) return
    void speak(props.question.speakText).finally(() => props.onstart?.())
  })
</script>

{#if isPosedAsWrite(question)}
  <WriteView {...props} {question} />
{:else}
  <TypedAnswer solution={question.solution} {lang} {texts} {locked} {onsubmit}>
    <p class="muted">{texts.dictationAsk(texts.langNames[lang])}</p>
    <ListenButton text={question.speakText} label={texts.listenAgain} />
  </TypedAnswer>
{/if}
