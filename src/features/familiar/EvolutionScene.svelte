<script lang="ts">
  // Scène d'évolution en fin de séance : 3 s au plus, qu'on peut passer. Le familier
  // grandit dans un éclat de lumière ; avec les animations réduites, un simple fondu.
  import { onMount } from 'svelte'
  import type { Chroma, Stage } from '../../db/types'
  import type { Texts } from '../../texts'
  import type { Species } from './species'
  import FamiliarFigure from './view/FamiliarFigure.svelte'

  let {
    species,
    to,
    chroma,
    name,
    texts,
    lowMotion,
    ondone
  }: {
    species: Species
    to: Stage
    chroma: Chroma
    name: string
    texts: Texts
    lowMotion: boolean
    ondone: () => void
  } = $props()

  /** Durée de la scène. */
  const SCENE_MS = 3000
  const from = $derived((to - 1) as Stage)

  onMount(() => {
    const timer = setTimeout(ondone, SCENE_MS)
    return () => clearTimeout(timer)
  })
</script>

<section
  class="scene"
  class:reduced={lowMotion}
  data-testid="evolution-scene"
  data-reduced={lowMotion}
  aria-live="polite"
>
  <div class="stack">
    <div class="old">
      <FamiliarFigure
        {species}
        stage={from}
        {chroma}
        mood="awake"
        reaction="none"
        accessory={null}
        size={160}
        {lowMotion}
      />
    </div>
    <div class="new">
      <FamiliarFigure
        {species}
        stage={to}
        {chroma}
        mood="awake"
        reaction={lowMotion ? 'none' : 'evolution'}
        accessory={null}
        size={160}
        {lowMotion}
      />
    </div>
    {#if !lowMotion}<div class="flash" aria-hidden="true"></div>{/if}
  </div>
  <h2>{texts.evolutionTitle(name, texts.stageNames[to] ?? '')}</h2>
  <button type="button" class="secondary" onclick={ondone}>{texts.evolutionSkip}</button>
</section>

<style>
  .scene {
    display: grid;
    gap: 1rem;
    justify-items: center;
    text-align: center;
  }
  .stack {
    position: relative;
    width: 160px;
    height: 160px;
  }
  .stack > div {
    position: absolute;
    inset: 0;
  }
  .old {
    animation: vanish 1.4s ease-in forwards;
  }
  .new {
    opacity: 0;
    animation: appear 1s ease-out 1.2s forwards;
  }
  .flash {
    border-radius: 50%;
    background: radial-gradient(circle, #fff6d0 0%, #f3d27a55 40%, transparent 70%);
    opacity: 0;
    animation: flash 1.2s ease-out 0.8s;
  }
  @keyframes vanish {
    60% {
      transform: scale(1.08);
      filter: brightness(1.8);
    }
    to {
      opacity: 0;
      transform: scale(1.15);
      filter: brightness(3);
    }
  }
  @keyframes appear {
    from {
      opacity: 0;
      transform: scale(0.85);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
  @keyframes flash {
    40% {
      opacity: 1;
      transform: scale(1.3);
    }
  }
  @keyframes fade-out {
    to {
      opacity: 0;
    }
  }
  @keyframes fade-in {
    to {
      opacity: 1;
    }
  }
  /* Animations réduites : un simple fondu, plus fort que la coupure globale (.low-motion). */
  :global(.low-motion) .reduced .old,
  .reduced .old {
    animation: fade-out 1.2s linear forwards !important;
  }
  :global(.low-motion) .reduced .new,
  .reduced .new {
    animation: fade-in 1.2s linear 1s forwards !important;
  }
</style>
