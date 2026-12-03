<script lang="ts">
  import { LANG_INFO } from '../../../content/lang-info'
  import type { QuestionProps } from '../registry'
  import TypedAnswer from '../typed/TypedAnswer.svelte'
  import type { ClozeQuestion } from './rules'

  let { question, lang, texts, locked, onsubmit }: QuestionProps<ClozeQuestion> = $props()
</script>

<TypedAnswer solution={question.solution} {lang} {texts} {locked} {onsubmit}>
  <p class="muted">{texts.clozeAsk}</p>
  <p class="prompt cloze" lang={LANG_INFO[lang].bcp47}>
    {question.before}<span class="gap" aria-label={texts.clozeGap}>____</span>{question.after}
  </p>
  {#if question.base}<p class="muted">({question.base})</p>{/if}
  <p class="muted translation">{question.translation}</p>
</TypedAnswer>
