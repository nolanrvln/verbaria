<script lang="ts">
  // Aperçu du ciel en chiffres, en attendant la carte (J2d).
  import type { Texts } from '../../texts'
  import type { SkyOverview } from '../stats/sky'

  let { sky, texts }: { sky: SkyOverview; texts: Texts } = $props()
</script>

<section aria-labelledby="sky-preview-title">
  <h2 id="sky-preview-title">{texts.skyTitle}</h2>
  <ul data-testid="sky-preview">
    <li>{texts.skyDiscovered(sky.discovered)}</li>
    <li>{texts.skyComplete(sky.complete, sky.constellations)}</li>
    {#if sky.comets > 0}<li>{texts.skyComets(sky.comets)}</li>{/if}
  </ul>
</section>
