<script lang="ts">
  import { speak, voice } from './speech.svelte'

  let { text, label }: { text: string; label: string } = $props()
</script>

{#if voice.status !== 'none'}
  <button
    type="button"
    class="secondary listen"
    aria-label={label}
    aria-pressed={voice.speaking === text}
    onclick={() => speak(text)}
  >
    🔊 {label}
  </button>
{/if}
