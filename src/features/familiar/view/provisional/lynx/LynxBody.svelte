<svelte:options namespace="svg" />

<script lang="ts">
  // Corps du lynx (dessin du prototype) : queue courte au bout noir, tronc ombré,
  // plastron, rosettes et pattes ; l'habit des stades 2 à 4 dans LynxAttire.
  import type { Stage } from '../../../../../db/types'
  import { mix, type Palette } from '../palette'
  import { LYNX, LYNX_BODY } from './geometry'
  import LynxAttire from './LynxAttire.svelte'

  let {
    stage,
    p,
    sleepy,
    animated
  }: { stage: Stage; p: Palette; sleepy: boolean; animated: boolean } = $props()

  const uid = $props.id()
  const ink = $derived(p.dark)
  const shade = $derived(mix(p.main, p.dark, 0.28))
  const light = $derived(mix(p.main, '#ffffff', 0.25))
  const bellyShade = $derived(mix(p.belly, p.dark, 0.14))
  const s = $derived(LYNX[stage])
  const TAIL = 'M74 106 C90 108 99 100 97 88'
  const ROSETTES = [
    [44, 84, 2.4, 1.8],
    [47.5, 80, 1.4, 1.1],
    [76, 83, 2.4, 1.8],
    [72.5, 79, 1.4, 1.1],
    [40, 96, 2, 1.5],
    [45, 104, 1.8, 1.3],
    [80, 95, 2, 1.5],
    [75, 104, 1.8, 1.3],
    [36, 104, 1.5, 1.1],
    [84, 104, 1.5, 1.1]
  ] as const
</script>

<defs>
  <clipPath id="{uid}-body"><path d={LYNX_BODY} /></clipPath>
</defs>

<g transform="translate(60 112) scale({s.body}) translate(-60 -112)">
  <g class={animated && !sleepy ? 'fam-breathe' : ''}>
    <LynxAttire layer="back" {stage} {p} {animated} />
    <g class={animated && !sleepy ? 'fam-tail' : ''}>
      <path d={TAIL} stroke={ink} stroke-width="12" fill="none" stroke-linecap="round" />
      <path d={TAIL} stroke={p.main} stroke-width="8" fill="none" stroke-linecap="round" />
      <path
        d="M97.5 94 C98 91.5 97.6 89.5 97 88"
        stroke={ink}
        stroke-width="9"
        fill="none"
        stroke-linecap="round"
      />
      <path
        d="M86 104.5 L88 100 M92 101 L94.5 97"
        stroke={ink}
        stroke-width="1.6"
        stroke-linecap="round"
      />
    </g>

    <ellipse cx="42" cy="101" rx="10" ry="11" fill={p.main} stroke={ink} stroke-width="2" />
    <ellipse cx="78" cy="101" rx="10" ry="11" fill={p.main} stroke={ink} stroke-width="2" />

    <path d={LYNX_BODY} fill={p.main} stroke={ink} stroke-width="2" stroke-linejoin="round" />
    <g clip-path="url(#{uid}-body)">
      <ellipse cx="84" cy="96" rx="16" ry="34" fill={shade} />
      <ellipse cx="46" cy="70" rx="9" ry="5" fill={light} opacity=".6" />
    </g>
    <path d={LYNX_BODY} fill="none" stroke={ink} stroke-width="2" stroke-linejoin="round" />

    <path
      d="M49 108 C46 92 50 76 60 72 C70 76 74 92 71 108 L67 104 L63 108 L60 103 L57 108 L53 104 Z"
      fill={p.belly}
    />
    <path
      d="M60 78 C66 82 69 92 69 104"
      stroke={bellyShade}
      stroke-width="3"
      fill="none"
      stroke-linecap="round"
    />
    <g fill={ink} opacity=".8">
      {#each ROSETTES as [cx, cy, rx, ry] (`${cx}-${cy}`)}<ellipse {cx} {cy} {rx} {ry} />{/each}
    </g>

    {#each [48, 62] as x (x)}
      <path
        d="M{x} 112 V95 Q{x} 90 {x + 5} 90 Q{x + 10} 90 {x + 10} 95 V112 Z"
        fill={p.main}
        stroke={ink}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path d="M{x + 8.5} 96 V111" stroke={shade} stroke-width="2.4" />
      <ellipse cx={x + 5} cy="110" rx="5.5" ry="3" fill={p.belly} stroke={ink} stroke-width="1.6" />
      <path
        d="M{x + 3} 108.5 V111 M{x + 7} 108.5 V111"
        stroke={ink}
        stroke-width="1.2"
        stroke-linecap="round"
      />
    {/each}

    <LynxAttire layer="front" {stage} {p} {animated} />
  </g>
</g>
