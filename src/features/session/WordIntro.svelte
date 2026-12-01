<script lang="ts">
  import { onMount } from 'svelte'
  import { LANG_INFO } from '../../content/lang-info'
  import type { Word } from '../../content/types'
  import type { Texts } from '../../texts'
  import ListenButton from '../tts/ListenButton.svelte'
  import { speak } from '../tts/speech.svelte'

  let {
    word,
    texts,
    canListen,
    onnext
  }: { word: Word; texts: Texts; canListen: boolean; onnext: () => void } = $props()

  const lang = $derived(LANG_INFO[word.lang].bcp47)
  onMount(() => {
    if (canListen) void speak(word.target[0] ?? '')
  })
</script>

<section class="intro" aria-labelledby="intro-word">
  <p class="muted">{texts.newWord}</p>
  <p id="intro-word" class="prompt" {lang}>{word.target.join(' / ')}</p>
  <p class="translation">{word.native.join(' / ')}</p>
  {#if word.ex}
    <blockquote>
      <p {lang}>{word.ex}</p>
      <p class="muted">{word.exFr}</p>
    </blockquote>
  {/if}
  {#if canListen}
    <div class="actions">
      <ListenButton text={word.target[0] ?? ''} label={texts.listen} />
      {#if word.ex}<ListenButton text={word.ex} label={texts.listenExample} />{/if}
    </div>
  {/if}
  <button type="button" class="next-btn" onclick={onnext}>{texts.understood}</button>
</section>
