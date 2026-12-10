<svelte:options namespace="svg" />

<script lang="ts">
  // Œil du lynx (prototype) : contour clair, iris, pupille fendue, reflets, paupière,
  // et le trait noir en larme typique du lynx. Fermé quand il dort.
  import { mix, type Palette } from '../palette'

  let {
    cx,
    side,
    scale,
    p,
    sleepy,
    animated
  }: {
    cx: number
    side: 1 | -1
    scale: number
    p: Palette
    sleepy: boolean
    animated: boolean
  } = $props()

  const ink = $derived(p.dark)
  const e = $derived(scale)
</script>

<ellipse {cx} cy="42" rx={9 * e} ry={9.4 * e} fill={p.belly} />
{#if sleepy}
  <path
    d="M{cx - 6} 42.5 Q{cx} 47.5 {cx + 6} 42.5"
    stroke={ink}
    stroke-width="2.2"
    fill="none"
    stroke-linecap="round"
  />
{:else}
  <g class={animated ? 'fam-blink' : ''}>
    <circle
      {cx}
      cy="42.6"
      r={6.8 * e}
      fill={mix(p.glow, p.dark, 0.35)}
      stroke={ink}
      stroke-width="1.6"
    />
    <ellipse {cx} cy="43.8" rx={5.4 * e} ry={4.6 * e} fill={p.glow} />
    <ellipse cx={cx + side * 0.4} cy="42.8" rx={2.9 * e} ry={4.7 * e} fill={ink} />
    <circle cx={cx + 2.5 * e} cy="39.6" r={2.3 * e} fill="#fff" />
    <circle cx={cx - 2.2 * e} cy="46.2" r={1 * e} fill="#fff" />
    <path
      d="M{cx - 7.6 * e} 41.4 Q{cx} {33.6 - (e - 1) * 6} {cx + 7.6 * e} 41.4"
      stroke={ink}
      stroke-width="2.4"
      fill="none"
      stroke-linecap="round"
    />
  </g>
{/if}
<path
  d="M{cx - side * 6.5} 48.5 Q{cx - side * 8} 52 {cx - side * 10.5} 55"
  stroke={ink}
  stroke-width="1.8"
  fill="none"
  stroke-linecap="round"
/>
