<script lang="ts">
  // Onglet Registre (statistiques de la langue active).
  import type { Texts } from '../../texts'

  let { texts }: { texts: Texts } = $props()
</script>

<main class="page">
  <h1>{texts.tabNames.register}</h1>
</main>
