<svelte:options namespace="svg" />

<script lang="ts">
  // Décors et habit de la chevêche selon le stade (prototype). Scène : astres médicéens (3),
  // aura céleste (4). Derrière le corps : mantelet pompéien (2-3), manteau étoilé (4).
  // Devant : rosace cosmatesque (2), cannocchiale de Galilée (3), étoile (4).
  import type { Stage } from '../../../../../db/types'
  import { mix, nightMantle, sparkle, type Palette } from '../palette'
  import { MEDICI } from './geometry'

  let {
    layer,
    stage,
    p,
    animated
  }: { layer: 'scene' | 'back' | 'front'; stage: Stage; p: Palette; animated: boolean } = $props()

  const ink = $derived(p.dark)
  const twinkle = $derived(animated ? 'fam-twinkle' : '')
  const CONSTELLATION = [
    [12, 74],
    [26, 56],
    [42, 64],
    [78, 64],
    [94, 56],
    [108, 74]
  ] as const
  const MANTLE_STARS = [
    [24, 98],
    [30, 84],
    [96, 98],
    [90, 84],
    [22, 104],
    [98, 104]
  ] as const
</script>

{#if layer === 'scene'}
  {#if stage === 3}
    <g class={animated ? 'fam-orbit' : ''} style="transform-origin: 60px 48px">
      <ellipse
        cx="60"
        cy="48"
        rx="48"
        ry="12"
        fill="none"
        stroke={p.glow}
        stroke-width="1"
        stroke-dasharray="2 3"
        opacity=".8"
      />
      {#each MEDICI as [cx, cy], i (i)}
        <circle {cx} {cy} r={i % 2 ? 2 : 2.6} fill={p.glow} stroke={ink} stroke-width=".6" />
      {/each}
    </g>
  {:else if stage >= 4}
    <circle cx="60" cy="70" r="54" fill={p.glow} opacity=".12" />
    <path
      d="M12 74 L26 56 L42 64 M78 64 L94 56 L108 74"
      stroke={p.glow}
      stroke-width=".9"
      fill="none"
      opacity=".8"
    />
    {#each CONSTELLATION as [cx, cy] (`${cx}-${cy}`)}
      <circle {cx} {cy} r="2.2" fill={p.glow} class={twinkle} />
    {/each}
  {/if}
{:else if layer === 'back'}
  {#if stage >= 2}
    <path
      d="M30 64 Q60 50 90 64 L104 108 Q60 118 16 108 Z"
      fill={stage >= 4 ? nightMantle(p.glow) : p.accent}
      stroke={ink}
      stroke-width="2"
      stroke-linejoin="round"
    />
    <path d="M19 104 Q60 114 101 104" stroke={p.glow} stroke-width="2.4" fill="none" />
    {#if stage >= 4}
      {#each MANTLE_STARS as [x, y] (`${x}-${y}`)}<path d={sparkle(x, y)} fill={p.glow} />{/each}
    {/if}
  {/if}
{:else if stage === 2}
  <g transform="translate(60 72)">
    <circle r="6" fill={p.glow} stroke={ink} stroke-width="1.3" />
    <path d={sparkle(0, 0, 6, 1.8)} fill={p.accent} stroke={ink} stroke-width=".7" />
  </g>
{:else if stage === 3}
  <g transform="translate(76 92) rotate(-28)">
    <rect
      x="-4"
      y="-3.2"
      width="26"
      height="6.4"
      rx="1.5"
      fill={mix(p.glow, '#8a5a1a', 0.35)}
      stroke={ink}
      stroke-width="1.3"
    />
    <rect
      x="18"
      y="-4.2"
      width="6"
      height="8.4"
      rx="1.2"
      fill={p.glow}
      stroke={ink}
      stroke-width="1.2"
    />
    <path d="M4 -3.2V3.2M10 -3.2V3.2" stroke={ink} stroke-width=".8" />
  </g>
  <g transform="translate(60 72)">
    <circle r="5.5" fill={p.glow} stroke={ink} stroke-width="1.3" />
    <circle r="2" fill={ink} />
  </g>
{:else if stage >= 4}
  <g transform="translate(60 72)" class={twinkle}>
    <path d={sparkle(0, 0, 9, 2.4)} fill={p.glow} stroke={ink} stroke-width="1.2" />
    <circle r="2.2" fill="#fff" />
  </g>
{/if}
