<script lang="ts">
  // Petite réaction du familier à chaque réponse, avec la lumière gagnée (« +13 »).
  import type { Texts } from '../../texts'
  import type { FamiliarState } from '../familiar/store'
  import FamiliarFigure from '../familiar/view/FamiliarFigure.svelte'
  import type { Dot } from './run.svelte'

  let {
    familiar,
    tone,
    light,
    texts,
    lowMotion
  }: {
    familiar: FamiliarState
    tone: Exclude<Dot, null>
    light: number
    texts: Texts
    lowMotion: boolean
  } = $props()
</script>

<div class="reaction" data-testid="familiar-reaction">
  <FamiliarFigure
    species={familiar.species}
    stage={familiar.row.stage}
    chroma={familiar.row.chroma}
    mood="awake"
    reaction={tone}
    accessory={null}
    size={56}
    {lowMotion}
  />
  <span class="gain" data-testid="light-gain" aria-label={texts.lightGainLabel(light)}>
    {texts.lightGain(light)}
  </span>
</div>

<style>
  .reaction {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .gain {
    color: #f3d27a;
    font-weight: 600;
  }
</style>
