<script lang="ts">
  import type { QuestionProps } from '../registry'
  import TypedAnswer from '../typed/TypedAnswer.svelte'
  import type { WriteQuestion } from './rules'

  let { question, lang, texts, locked, onsubmit }: QuestionProps<WriteQuestion> = $props()
</script>

<TypedAnswer solution={question.solution} {lang} {texts} {locked} {onsubmit}>
  <p class="muted">{texts.writeAsk(texts.langNames[lang])}</p>
  <p class="prompt">{question.prompt}</p>
</TypedAnswer>
