<script lang="ts">
  // Signale une seule fois (par langue) qu'aucune voix n'est installée.
  import type { Lang } from '../../content/types'
  import { t } from '../../texts'
  import { shouldWarnNoVoice, voice } from './speech.svelte'

  let { lang }: { lang: Lang } = $props()
  let show = $state(false)
  let checked = false

  $effect(() => {
    if (voice.status === 'none' && !checked) {
      checked = true
      show = shouldWarnNoVoice(lang)
    }
  })
</script>

{#if show}
  <div class="banner" role="status">
    <p>{t.noVoice(t.langNames[lang].toLowerCase())}</p>
    <button type="button" class="secondary" onclick={() => (show = false)}>{t.dismiss}</button>
  </div>
{/if}
