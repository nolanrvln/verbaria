<script lang="ts">
  // Dernier mot observé, avec sa traduction et l'écoute.
  import { LANG_INFO } from '../../content/lang-info'
  import type { Word } from '../../content/types'
  import type { Texts } from '../../texts'
  import ListenButton from '../tts/ListenButton.svelte'

  let { word, texts }: { word: Word; texts: Texts } = $props()
</script>

<section aria-labelledby="last-word-title">
  <h2 id="last-word-title">{texts.lastWordTitle}</h2>
  <p data-testid="last-word">
    <strong lang={LANG_INFO[word.lang].bcp47}>{word.target.join(' / ')}</strong>
    — {word.native.join(' / ')}
  </p>
  <ListenButton text={word.target[0] ?? ''} label={texts.listen} />
</section>
