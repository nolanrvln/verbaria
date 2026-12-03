<script lang="ts">
  // Pastille de langue : un toucher ouvre le choix, un second choisit.
  import { LANGS, type Lang } from '../../content/types'
  import type { Texts } from '../../texts'

  let {
    lang,
    texts,
    onchoose
  }: { lang: Lang | null; texts: Texts; onchoose: (lang: Lang) => void } = $props()

  let open = $state(false)

  function choose(l: Lang) {
    open = false
    onchoose(l)
  }
</script>

<div class="pill-wrap">
  <button
    type="button"
    class="secondary pill"
    data-testid="lang-pill"
    aria-expanded={open}
    aria-haspopup="true"
    onclick={() => (open = !open)}
  >
    {lang ? texts.langPill(texts.langNames[lang]) : texts.langPillNone}
  </button>
  {#if open}
    <div class="menu" role="group" aria-label={texts.langMenu}>
      {#each LANGS as l (l)}
        <button type="button" class="secondary" aria-pressed={l === lang} onclick={() => choose(l)}>
          {texts.langNames[l]}
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .pill-wrap {
    position: relative;
  }
  .pill {
    border-radius: 999px;
    padding-inline: 0.9rem;
  }
  .menu {
    position: absolute;
    z-index: 20;
    top: calc(100% + 0.25rem);
    left: 0;
    display: grid;
    gap: 0.25rem;
    padding: 0.5rem;
    background: #0b1529;
    border: 1px solid #d8b86a;
    border-radius: 0.5rem;
  }
</style>
