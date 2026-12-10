<svelte:options namespace="svg" />

<script lang="ts">
  // Habit du lynx selon le stade (prototype). Derrière le corps : sphère armillaire (3),
  // aura céleste (4), mantelet (2 à 4). Devant : fermoir de lacería (2), astrolabe (3), étoile (4).
  import type { Stage } from '../../../../../db/types'
  import { mix, nightMantle, sparkle, type Palette } from '../palette'

  let {
    layer,
    stage,
    p,
    animated
  }: { layer: 'back' | 'front'; stage: Stage; p: Palette; animated: boolean } = $props()

  const ink = $derived(p.dark)
  const twinkle = $derived(animated ? 'fam-twinkle' : '')
  const MANTLE_STARS = [
    [30, 96],
    [36, 84],
    [90, 96],
    [84, 84],
    [28, 104],
    [92, 104],
    [40, 100],
    [80, 100]
  ] as const
  const CONSTELLATION = [
    [14, 70],
    [28, 52],
    [44, 60],
    [76, 60],
    [92, 52],
    [106, 70]
  ] as const
</script>

{#if layer === 'back'}
  {#if stage === 3}
    <g
      fill="none"
      stroke={p.glow}
      stroke-width="1.6"
      opacity=".9"
      class={animated ? 'fam-orbit' : ''}
    >
      <ellipse cx="60" cy="78" rx="46" ry="14" transform="rotate(-18 60 78)" />
      <ellipse cx="60" cy="78" rx="46" ry="14" transform="rotate(24 60 78)" />
      <circle cx="60" cy="78" r="44" stroke-dasharray="2 4" />
    </g>
  {/if}
  {#if stage >= 4}
    <circle cx="60" cy="74" r="52" fill={p.glow} opacity=".12" />
    <path
      d="M14 70 L28 52 L44 60 M76 60 L92 52 L106 70"
      stroke={p.glow}
      stroke-width=".9"
      fill="none"
      opacity=".8"
    />
    {#each CONSTELLATION as [cx, cy] (`${cx}-${cy}`)}
      <circle {cx} {cy} r="2.2" fill={p.glow} class={twinkle} />
    {/each}
  {/if}
  {#if stage >= 2}
    <path
      d="M34 68 Q60 56 86 68 L97 108 Q60 118 23 108 Z"
      fill={stage >= 4 ? nightMantle(p.glow) : p.accent}
      stroke={ink}
      stroke-width="2"
      stroke-linejoin="round"
    />
    {#if stage >= 4}
      {#each MANTLE_STARS as [x, y] (`${x}-${y}`)}<path d={sparkle(x, y)} fill={p.glow} />{/each}
    {/if}
    <path d="M26 104 Q60 113 94 104" stroke={p.glow} stroke-width="2.6" fill="none" />
    <path
      d="M40 72 L33 104 M80 72 L87 104"
      stroke={mix(p.accent, p.dark, 0.3)}
      stroke-width="1.6"
      fill="none"
    />
  {/if}
{:else if stage === 2}
  <g transform="translate(60 74)">
    {#each [0, 45] as r (r)}
      <rect
        x="-5.5"
        y="-5.5"
        width="11"
        height="11"
        fill={p.glow}
        stroke={ink}
        stroke-width="1.4"
        transform="rotate({r})"
      />
    {/each}
    <circle r="2.4" fill={p.accent} stroke={ink} stroke-width="1" />
  </g>
{:else if stage === 3}
  <g transform="translate(60 76)">
    <circle r="7" fill={p.glow} stroke={ink} stroke-width="1.4" />
    <circle r="4.6" fill="none" stroke={ink} stroke-width=".8" />
    <path d="M-4.6 0H4.6M0 -4.6V4.6M-3 -3L3 3" stroke={ink} stroke-width=".7" />
    <circle cy="-8.5" r="1.6" fill="none" stroke={ink} stroke-width="1" />
  </g>
{:else if stage >= 4}
  <g transform="translate(60 75)" class={twinkle}>
    <path d={sparkle(0, 0, 9, 2.4)} fill={p.glow} stroke={ink} stroke-width="1.2" />
    <circle r="2.2" fill="#fff" />
  </g>
{/if}
