<svelte:options namespace="svg" />

<script lang="ts">
  // Oreille du lynx (prototype) avec son pinceau noir, enflammé à partir du stade 2.
  // `side` : 1 à gauche, -1 en miroir à droite ; `twitch` : l'oreille qui frémit.
  import type { Stage } from '../../../../../db/types'
  import { mix, type Palette } from '../palette'
  import { LYNX } from './geometry'

  let {
    side,
    twitch,
    stage,
    p,
    sleepy,
    animated
  }: {
    side: 1 | -1
    twitch: boolean
    stage: Stage
    p: Palette
    sleepy: boolean
    animated: boolean
  } = $props()

  const ink = $derived(p.dark)
  const t = $derived(LYNX[stage].tuft)
  const tip = $derived(`${32.8 - t * 0.2} ${6 - t}`)
</script>

<g transform="translate(60 0) scale({side} 1) translate(-60 0)">
  <g class={animated && twitch && !sleepy ? 'fam-twitch' : ''}>
    <path
      d="M38 31 C35 22 33 13 33.5 6 C41 9 49 15 54 22 Z"
      fill={p.main}
      stroke={ink}
      stroke-width="2"
      stroke-linejoin="round"
    />
    <path d="M39.5 27 C38 21 37 15 37.5 11 C42 14 46 18 49.5 22.5 Z" fill={p.belly} />
    <path
      d="M37.5 11 C38.5 16 41 20 44 23"
      stroke={mix(p.belly, p.dark, 0.14)}
      stroke-width="1.2"
      fill="none"
    />
    <path
      d="M31.8 9.5 C32 {6 - t * 0.5} {32.5 - t * 0.15} {6 - t} {tip} C34.5 {6 -
        t * 0.5} 36 5 36.8 8.5 Z"
      fill={ink}
    />
    {#if stage >= 2}
      <path
        class={animated ? 'fam-flame' : ''}
        d="M{32.8 - t * 0.2} {7 - t} q-3.2 -4.2 0 -9 q3.2 4.8 0 9 z"
        fill={p.glow}
        stroke={ink}
        stroke-width="1"
      />
    {/if}
  </g>
</g>
