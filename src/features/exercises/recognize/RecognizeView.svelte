<script lang="ts">
  import ListenButton from '../../tts/ListenButton.svelte'
  import type { QuestionProps } from '../registry'
  import type { RecognizeQuestion } from './rules'

  let { question, texts, locked, canListen, onsubmit }: QuestionProps<RecognizeQuestion> = $props()
  let picked = $state<string | null>(null)

  function choose(choice: string) {
    if (locked) return
    picked = choice
    onsubmit({ input: choice, hint: 0 })
  }
</script>

<section class="question" aria-labelledby="q-prompt">
  <p class="muted">{texts.recognizeAsk}</p>
  <p id="q-prompt" class="prompt" lang={question.word.lang}>{question.prompt}</p>
  {#if canListen}<ListenButton text={question.speakText} label={texts.listen} />{/if}
  <div class="choices">
    {#each question.choices as choice, i (choice)}
      <button
        type="button"
        class="choice"
        class:right={locked && choice === question.solution}
        class:picked={locked && choice === picked}
        disabled={locked}
        data-choice={i + 1}
        onclick={() => choose(choice)}
      >
        {choice}
      </button>
    {/each}
  </div>
</section>
