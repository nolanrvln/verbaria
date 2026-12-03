<script lang="ts">
  // Onglet Ciel : écran d'attente jusqu'à la carte en Canvas (J2d).
  import type { Texts } from '../../texts'

  let { texts }: { texts: Texts } = $props()
</script>

<main class="page">
  <h1>{texts.tabNames.sky}</h1>
  <p class="muted">{texts.skySoon}</p>
</main>
