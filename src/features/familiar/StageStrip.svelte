<script lang="ts">
  // Les cinq stades : ceux atteints, le suivant en silhouette, les autres voilés.
  import type { Chroma, Stage } from '../../db/types'
  import type { Texts } from '../../texts'
  import type { Species } from './species'
  import FamiliarFigure from './view/FamiliarFigure.svelte'

  let {
    species,
    stage,
    chroma,
    texts
  }: { species: Species; stage: Stage; chroma: Chroma; texts: Texts } = $props()

  const STAGES: Stage[] = [0, 1, 2, 3, 4]
  const stateOf = (s: Stage) => (s <= stage ? 'reached' : s === stage + 1 ? 'next' : 'veiled')
  const label = $derived({
    reached: texts.stageReached,
    next: texts.stageNext,
    veiled: texts.stageVeiled
  })
</script>

<section aria-labelledby="stages-title">
  <h3 id="stages-title">{texts.stagesTitle}</h3>
  <ol class="stages">
    {#each STAGES as s (s)}
      {@const state = stateOf(s)}
      <li class={state} data-testid="stage-{s}" data-state={state}>
        <FamiliarFigure
          {species}
          stage={s}
          {chroma}
          mood="awake"
          reaction="none"
          accessory={null}
          size={52}
          lowMotion={true}
        />
        <span>{state === 'veiled' ? '?' : texts.stageNames[s]}</span>
        <span class="visually-hidden">{label[state]}</span>
      </li>
    {/each}
  </ol>
</section>

<style>
  .stages {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 0.25rem;
    padding: 0;
    list-style: none;
    text-align: center;
    font-size: 0.75rem;
  }
  .stages li {
    display: grid;
    justify-items: center;
    gap: 0.25rem;
  }
  .next :global(svg) {
    filter: brightness(0) opacity(0.6);
  }
  .veiled :global(svg) {
    filter: brightness(0) blur(3px) opacity(0.25);
  }
</style>
