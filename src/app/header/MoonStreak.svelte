<script lang="ts">
  // Série de nuits d'observation : une lune qui croît jusqu'à la pleine lune au 7ᵉ jour.
  import type { Texts } from '../../texts'
  import { moonPhase } from '../../features/stats/nights'

  let { days, texts }: { days: number; texts: Texts } = $props()

  const R = 10
  // Partie éclairée à droite (lune croissante) : demi-cercle, puis le terminateur
  // (une demi-ellipse dont la largeur dépend de la phase).
  const lit = $derived.by(() => {
    const f = moonPhase(days)
    if (f <= 0) return ''
    const rx = Math.abs(1 - 2 * f) * R
    const sweep = f < 0.5 ? 0 : 1
    return `M12 2 A${R} ${R} 0 0 1 12 22 A${rx} ${R} 0 0 ${sweep} 12 2 Z`
  })
</script>

<span class="streak" data-testid="streak">
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
    <circle cx="12" cy="12" r={R} class="dark" />
    {#if lit}<path d={lit} class="lit" />{/if}
  </svg>
  <span aria-hidden="true">{days}</span>
  <span class="visually-hidden">{texts.streak(days)}</span>
</span>

<style>
  .streak {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
  }
  .dark {
    fill: #1c2c52;
    stroke: #f1ead855;
  }
  .lit {
    fill: #f1ead8;
  }
</style>
