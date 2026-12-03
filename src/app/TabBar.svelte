<script lang="ts">
  // Barre des 4 onglets, en bas de l'écran (masquée sur les écrans poussés).
  import type { Texts } from '../texts'
  import { TABS, type Tab } from './nav/stack'

  let { texts, current, onselect }: { texts: Texts; current: Tab; onselect: (tab: Tab) => void } =
    $props()
</script>

<nav class="tabbar" aria-label={texts.tabsLabel}>
  {#each TABS as tab (tab)}
    <button
      type="button"
      class="tab"
      data-testid={`tab-${tab}`}
      aria-current={tab === current ? 'page' : undefined}
      onclick={() => onselect(tab)}
    >
      {texts.tabNames[tab]}
    </button>
  {/each}
</nav>

<style>
  .tabbar {
    position: fixed;
    inset: auto 0 0 0;
    z-index: 10;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    padding-bottom: env(safe-area-inset-bottom);
    background: #0b1529;
    border-top: 1px solid #d8b86a55;
  }
  .tab {
    justify-content: center;
    min-height: 56px;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: inherit;
    opacity: 0.7;
  }
  .tab[aria-current='page'] {
    opacity: 1;
    color: #d8b86a;
    box-shadow: inset 0 2px 0 #d8b86a;
  }
</style>
