<svelte:options namespace="svg" />

<script lang="ts">
  // Tête de la chevêche (prototype) : ronde sans aigrettes, grands yeux sur disque clair,
  // sourcils blancs en V, bec ; laurier (2), lunettes (3), étoile et couronne d'étoiles (4).
  import type { Stage } from '../../../../../db/types'
  import { halo, mix, sparkle, type Palette } from '../palette'
  import { OWL, OWL_HEAD, OWL_SPOTS_HEAD } from './geometry'

  let {
    stage,
    p,
    sleepy,
    animated
  }: { stage: Stage; p: Palette; sleepy: boolean; animated: boolean } = $props()

  const uid = $props.id()
  const ink = $derived(p.dark)
  const s = $derived(OWL[stage])
  const twinkle = $derived(animated ? 'fam-twinkle' : '')
  const HALO = halo(44)
  const BROWS = 'M36 35 Q47 30 58 38 M84 35 Q73 30 62 38'
  const LAUREL = [
    [36, 30, -60],
    [41, 24, -40],
    [48, 20, -20],
    [72, 20, 20],
    [79, 24, 40],
    [84, 30, 60]
  ] as const
</script>

<defs>
  <clipPath id="{uid}-head"><path d={OWL_HEAD} /></clipPath>
</defs>

<g
  transform="translate(60 {46 + s.hy}) scale({s.head}) rotate({sleepy
    ? s.tilt + 8
    : s.tilt}) translate(-60 -46)"
>
  <g class={animated && !sleepy ? 'fam-turn' : ''}>
    <path d={OWL_HEAD} fill={p.main} stroke={ink} stroke-width="2" />
    <g clip-path="url(#{uid}-head)">
      <ellipse cx="82" cy="62" rx="22" ry="14" fill={mix(p.main, p.dark, 0.3)} />
      <ellipse cx="50" cy="26" rx="12" ry="5" fill={mix(p.main, '#ffffff', 0.3)} opacity=".6" />
    </g>
    <path d={OWL_HEAD} fill="none" stroke={ink} stroke-width="2" />
    {#if s.fluff}
      <path
        d="M44 19 l-2 -6 l5 4 M60 17 l0 -7 l3 6 M76 19 l2 -6 l-5 4"
        stroke={ink}
        stroke-width="1.6"
        fill={p.main}
        stroke-linejoin="round"
      />
    {/if}
    <g fill={p.belly}>
      {#each OWL_SPOTS_HEAD as [cx, cy] (`${cx}-${cy}`)}<circle {cx} {cy} r="1.5" />{/each}
    </g>

    {#each [[48, 1] as const, [72, -1] as const] as [cx, side] (cx)}
      <circle {cx} cy="45" r={11.5 * s.eye} fill={p.belly} />
      {#if sleepy}
        <path
          d="M{cx - 7} 45 Q{cx} 50.5 {cx + 7} 45"
          stroke={ink}
          stroke-width="2.3"
          fill="none"
          stroke-linecap="round"
        />
      {:else}
        <g class={animated ? 'fam-blink' : ''}>
          <circle
            {cx}
            cy="45"
            r={8.6 * s.eye}
            fill={mix(p.glow, p.dark, 0.3)}
            stroke={ink}
            stroke-width="1.8"
          />
          <circle {cx} cy="45.8" r={7 * s.eye} fill={p.glow} />
          <circle cx={cx + side * 0.4} cy="45.3" r={4.1 * s.eye} fill={ink} />
          <circle cx={cx + 2.8 * s.eye} cy="41.6" r={2.4 * s.eye} fill="#fff" />
          <circle cx={cx - 2.4 * s.eye} cy="49" r={1.1 * s.eye} fill="#fff" />
        </g>
      {/if}
    {/each}

    <path d={BROWS} stroke={p.belly} stroke-width="3.4" fill="none" stroke-linecap="round" />
    <path
      d={BROWS}
      stroke={ink}
      stroke-width=".9"
      fill="none"
      stroke-linecap="round"
      opacity=".6"
    />
    <path
      d="M56.5 52 Q60 50 63.5 52 L60 60 Z"
      fill={mix(p.glow, '#9a8a60', 0.45)}
      stroke={ink}
      stroke-width="1.3"
      stroke-linejoin="round"
    />
    <ellipse cx="38" cy="55" rx="4" ry="2.4" fill="#E9897A" opacity=".45" />
    <ellipse cx="82" cy="55" rx="4" ry="2.4" fill="#E9897A" opacity=".45" />

    {#if stage === 2}
      <g fill="#7d9a5b" stroke={ink} stroke-width=".8">
        {#each LAUREL as [cx, cy, r] (`${cx}-${cy}`)}
          <ellipse {cx} {cy} rx="5" ry="2.2" transform="rotate({r} {cx} {cy})" />
        {/each}
      </g>
    {:else if stage === 3}
      <g fill="none" stroke={p.glow} stroke-width="1.5">
        <circle cx="48" cy="45" r="11" /><circle cx="72" cy="45" r="11" />
      </g>
    {:else if stage >= 4}
      <path
        d={sparkle(60, 29.5, 5.5, 1.4)}
        fill={p.glow}
        stroke={ink}
        stroke-width=".8"
        class={twinkle}
      />
      {#each HALO as [cx, cy], i (i)}
        <circle
          {cx}
          {cy}
          r={i === 3 ? 2.6 : 1.8}
          fill={p.glow}
          stroke={ink}
          stroke-width=".5"
          class={twinkle}
          style="animation-delay: {i * 0.35}s"
        />
      {/each}
    {/if}
  </g>
</g>
