<script lang="ts">
  // Onglet Familier : écran d'attente jusqu'au familier provisoire (J2c).
  import type { Texts } from '../../texts'

  let { texts }: { texts: Texts } = $props()
</script>

<main class="page">
  <h1>{texts.tabNames.familiar}</h1>
  <p class="muted">{texts.familiarSoon}</p>
</main>
