<script lang="ts">
  // Le familier dans un astrolabe simple : une étoile s'allume par constellation achevée
  // (isConstellationComplete). Endormi s'il dort.
  import type { Texts } from '../../texts'
  import type { FamiliarState } from '../familiar/store'
  import FamiliarFigure from '../familiar/view/FamiliarFigure.svelte'

  let {
    texts,
    familiar,
    complete,
    total,
    lowMotion
  }: {
    texts: Texts
    familiar: FamiliarState | null
    complete: number
    total: number
    lowMotion: boolean
  } = $props()

  const R = 66
  const stars = $derived(
    Array.from({ length: total }, (_, i) => {
      const a = (2 * Math.PI * i) / Math.max(total, 1) - Math.PI / 2
      return { x: 80 + R * Math.cos(a), y: 80 + R * Math.sin(a), lit: i < complete }
    })
  )
</script>

<div class="familiar-slot" data-testid="familiar-slot" aria-label={texts.familiarSlot}>
  <svg class="astrolabe" viewBox="0 0 160 160" aria-hidden="true">
    <circle cx="80" cy="80" r="74" fill="none" stroke="#d8b86a" stroke-width="1.2" opacity=".7" />
    <circle cx="80" cy="80" r="58" fill="none" stroke="#d8b86a" stroke-width=".6" opacity=".4" />
    {#each stars as s, i (i)}
      <circle cx={s.x} cy={s.y} r={s.lit ? 2.2 : 1.2} fill={s.lit ? '#f3d27a' : '#5b6b94'} />
    {/each}
  </svg>
  {#if familiar}
    <div class="figure">
      <FamiliarFigure
        species={familiar.species}
        stage={familiar.row.stage}
        chroma={familiar.row.chroma}
        mood={familiar.asleep ? 'asleep' : 'awake'}
        reaction="none"
        accessory={null}
        size={104}
        {lowMotion}
      />
    </div>
  {/if}
  <p class="visually-hidden" data-testid="astrolabe" data-lit={complete}>
    {texts.astrolabe(complete, total)}
  </p>
</div>
{#if familiar?.asleep}<p class="muted asleep" data-testid="asleep">{texts.asleep}</p>{/if}

<style>
  .familiar-slot {
    position: relative;
    width: 10rem;
    height: 10rem;
    margin: 0 auto;
  }
  .astrolabe {
    position: absolute;
    inset: 0;
  }
  .figure {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
  }
  .asleep {
    text-align: center;
    margin: 0;
  }
</style>
