<script lang="ts">
  // Emplacement du familier dans son astrolabe : vide jusqu'au familier provisoire (J2c).
  import type { Texts } from '../../texts'

  let { texts }: { texts: Texts } = $props()
</script>

<div class="familiar-slot" data-testid="familiar-slot" aria-label={texts.familiarSlot}></div>

<style>
  .familiar-slot {
    height: 9rem;
  }
</style>
