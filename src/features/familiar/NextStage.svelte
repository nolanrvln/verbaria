<script lang="ts">
  // Ce qui manque pour le stade suivant : les deux conditions, en texte et en jauge en anneau
  // (anneau extérieur : lumière ; anneau intérieur : mots écrits sans aide).
  import type { Texts } from '../../texts'
  import type { Progress } from './evolution'

  let { progress, texts }: { progress: Progress | null; texts: Texts } = $props()

  const ring = (r: number, ratio: number) => {
    const length = 2 * Math.PI * r
    return `stroke-dasharray: ${length * ratio} ${length}`
  }
</script>

<section class="next" data-testid="next-stage">
  {#if progress}
    <h3>{texts.nextStageTitle(texts.stageNames[progress.stage] ?? '')}</h3>
    <div class="gauge">
      <svg viewBox="0 0 80 80" width="88" height="88" aria-hidden="true">
        <circle cx="40" cy="40" r="34" class="track" />
        <circle cx="40" cy="40" r="34" class="light" style={ring(34, progress.lightRatio)} />
        <circle cx="40" cy="40" r="25" class="track" />
        <circle cx="40" cy="40" r="25" class="share" style={ring(25, progress.shareRatio)} />
      </svg>
      <ul>
        <li>{texts.needLight(progress.light, progress.rule.light)}</li>
        <li>{texts.needWritten(Math.floor(progress.share * 100), progress.rule.level)}</li>
      </ul>
    </div>
  {:else}
    <p>{texts.lastStage}</p>
  {/if}
</section>

<style>
  .gauge {
    display: flex;
    gap: 1rem;
    align-items: center;
  }
  .gauge ul {
    margin: 0;
    padding-left: 1rem;
  }
  circle {
    fill: none;
    stroke-width: 6;
    stroke-linecap: round;
    transform: rotate(-90deg);
    transform-origin: 40px 40px;
  }
  .track {
    stroke: #2a3a63;
  }
  .light {
    stroke: #f3d27a;
  }
  .share {
    stroke: #9fd8ff;
  }
</style>
