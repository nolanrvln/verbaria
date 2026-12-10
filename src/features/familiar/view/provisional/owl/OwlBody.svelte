<svelte:options namespace="svg" />

<script lang="ts">
  // Corps de la chevêche (prototype) : branche d'olivier, ailes repliées, ventre clair strié,
  // taches blanches, serres ; décors et habit des stades 2 à 4 dans OwlAttire.
  import type { Stage } from '../../../../../db/types'
  import { mix, type Palette } from '../palette'
  import { OWL, OWL_BODY, OWL_SPOTS_BODY } from './geometry'
  import OwlAttire from './OwlAttire.svelte'

  let {
    stage,
    p,
    sleepy,
    animated
  }: { stage: Stage; p: Palette; sleepy: boolean; animated: boolean } = $props()

  const uid = $props.id()
  const ink = $derived(p.dark)
  const shade = $derived(mix(p.main, p.dark, 0.3))
  const s = $derived(OWL[stage])
  const STRIPES =
    'M52 80 Q54 84 52 88 M60 78 Q62 82 60 86 M68 80 Q70 84 68 88 M50 92 Q52 96 50 100 M60 92 Q62 96 60 100 M70 92 Q72 96 70 100 M55 102 Q57 106 55 110 M65 102 Q67 106 65 110'
</script>

<defs>
  <clipPath id="{uid}-body"><path d={OWL_BODY} /></clipPath>
</defs>

<OwlAttire layer="scene" {stage} {p} {animated} />

<path
  d="M18 112 Q60 106 102 112"
  stroke={mix(p.dark, '#6b4f2a', 0.5)}
  stroke-width="4"
  fill="none"
  stroke-linecap="round"
/>
<g fill="#7d9a5b" stroke={ink} stroke-width=".8">
  <ellipse cx="24" cy="107" rx="6" ry="2.4" transform="rotate(-25 24 107)" />
  <ellipse cx="96" cy="107" rx="6" ry="2.4" transform="rotate(25 96 107)" />
</g>

<g transform="translate(60 112) scale({s.body}) translate(-60 -112)">
  <g class={animated && !sleepy ? 'fam-breathe' : ''}>
    {#each [1, -1] as m (m)}
      <path
        transform="translate(60 0) scale({m} 1) translate(-60 0)"
        d="M34 66 C22 78 24 100 36 108 C40 96 40 80 38 68 Z"
        fill={p.main}
        stroke={ink}
        stroke-width="2"
        stroke-linejoin="round"
      />
    {/each}
    <g fill={p.belly}>
      <circle cx="31" cy="84" r="1.6" /><circle cx="33" cy="94" r="1.4" />
      <circle cx="89" cy="84" r="1.6" /><circle cx="87" cy="94" r="1.4" />
    </g>

    <OwlAttire layer="back" {stage} {p} {animated} />

    <path d={OWL_BODY} fill={p.main} stroke={ink} stroke-width="2" />
    <g clip-path="url(#{uid}-body)">
      <ellipse cx="84" cy="96" rx="14" ry="30" fill={shade} />
      <ellipse cx="60" cy="92" rx="17" ry="20" fill={p.belly} />
      <path d={STRIPES} stroke={shade} stroke-width="1.8" fill="none" stroke-linecap="round" />
    </g>
    <path d={OWL_BODY} fill="none" stroke={ink} stroke-width="2" />
    {#if stage === 0}
      <path
        d="M34 80 l-4 -2 l3 4 M86 80 l4 -2 l-3 4 M40 104 l-3 3 l4 -1 M80 104 l3 3 l-4 -1"
        stroke={ink}
        stroke-width="1.4"
        fill="none"
        stroke-linecap="round"
      />
    {/if}
    <g fill={p.belly}>
      {#each OWL_SPOTS_BODY as [cx, cy] (`${cx}-${cy}`)}<circle {cx} {cy} r="1.8" />{/each}
    </g>
    <path
      d="M50 108 l-3 5 M53 109 l0 5 M56 108 l3 5 M64 108 l-3 5 M67 109 l0 5 M70 108 l3 5"
      fill="none"
      stroke={ink}
      stroke-width="1.3"
    />

    <OwlAttire layer="front" {stage} {p} {animated} />
  </g>
</g>
