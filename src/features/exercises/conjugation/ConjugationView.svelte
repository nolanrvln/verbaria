<script lang="ts">
  import { LANG_INFO } from '../../../content/lang-info'
  import type { QuestionProps } from '../registry'
  import TypedAnswer from '../typed/TypedAnswer.svelte'
  import type { ConjugationQuestion } from './rules'

  let { question, lang, texts, locked, onsubmit }: QuestionProps<ConjugationQuestion> = $props()
</script>

<TypedAnswer solution={question.solution} {lang} {texts} {locked} {onsubmit}>
  <p class="muted">{texts.conjugationAsk}</p>
  <p class="prompt" lang={LANG_INFO[lang].bcp47}>{question.infinitive}</p>
  <p class="muted">{question.translation}</p>
  <p>
    <strong lang={LANG_INFO[lang].bcp47}>{question.person}</strong>
    · <span data-tense={question.tense}>{question.tenseName}</span>
  </p>
</TypedAnswer>
