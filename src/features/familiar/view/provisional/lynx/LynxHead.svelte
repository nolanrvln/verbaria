<svelte:options namespace="svg" />

<script lang="ts">
  // Tête du lynx (prototype) : collerette rayée, oreilles, front rayé, yeux, museau ;
  // lunettes d'astronome (3), étoile au front et couronne d'étoiles (4).
  import type { Stage } from '../../../../../db/types'
  import { halo, mix, sparkle, type Palette } from '../palette'
  import { LYNX, LYNX_HEAD } from './geometry'
  import LynxEar from './LynxEar.svelte'
  import LynxEye from './LynxEye.svelte'

  let {
    stage,
    p,
    sleepy,
    animated
  }: { stage: Stage; p: Palette; sleepy: boolean; animated: boolean } = $props()

  const uid = $props.id()
  const ink = $derived(p.dark)
  const s = $derived(LYNX[stage])
  const twinkle = $derived(animated ? 'fam-twinkle' : '')
  const HALO = halo(40)
  const SPECKLES = [
    [43, 30, 1.4],
    [77, 30, 1.4],
    [39, 36, 1.2],
    [81, 36, 1.2],
    [47, 25.5, 1],
    [73, 25.5, 1]
  ] as const
</script>

<defs>
  <clipPath id="{uid}-head"><path d={LYNX_HEAD} /></clipPath>
</defs>

<g
  transform="translate(60 {44 + s.hy}) scale({s.head}) rotate({sleepy
    ? s.tilt + 6
    : s.tilt}) translate(-60 -44)"
>
  <g class={animated && !sleepy ? 'fam-bob' : ''}>
    <g transform="translate(60 50) scale({s.ruff}) translate(-60 -50)">
      {#each [1, -1] as m (m)}
        <g transform="translate(60 0) scale({m} 1) translate(-60 0)">
          <path
            d="M38 48 L25 59 L33.5 59.5 L27 70 L39 64.5 L40 74 L52 62 Z"
            fill={p.belly}
            stroke={ink}
            stroke-width="2"
            stroke-linejoin="round"
          />
          <path
            d="M30 64.5 L38 61 M36 69.5 L43 64"
            stroke={ink}
            stroke-width="1.7"
            stroke-linecap="round"
          />
        </g>
      {/each}
    </g>
    <LynxEar side={1} twitch={false} {stage} {p} {sleepy} {animated} />
    <LynxEar side={-1} twitch={true} {stage} {p} {sleepy} {animated} />

    <path d={LYNX_HEAD} fill={p.main} stroke={ink} stroke-width="2" stroke-linejoin="round" />
    <g clip-path="url(#{uid}-head)">
      <ellipse cx="80" cy="58" rx="22" ry="14" fill={mix(p.main, p.dark, 0.28)} />
      <ellipse cx="52" cy="26" rx="10" ry="4.5" fill={mix(p.main, '#ffffff', 0.25)} opacity=".7" />
    </g>
    <path d={LYNX_HEAD} fill="none" stroke={ink} stroke-width="2" stroke-linejoin="round" />
    <path
      d="M54 21.5 L55.5 29 M58.5 20.5 L59 28.5 M61.5 20.5 L61 28.5 M66 21.5 L64.5 29"
      stroke={ink}
      stroke-width="1.6"
      stroke-linecap="round"
    />
    <g fill={ink} opacity=".75">
      {#each SPECKLES as [cx, cy, r] (`${cx}-${cy}`)}<circle {cx} {cy} {r} />{/each}
    </g>

    <LynxEye cx={49} side={1} scale={s.eye} {p} {sleepy} {animated} />
    <LynxEye cx={71} side={-1} scale={s.eye} {p} {sleepy} {animated} />

    {#if stage === 3}
      <g fill="none" stroke={p.glow} stroke-width="1.5">
        <circle cx="49" cy="42.6" r="9" /><circle cx="71" cy="42.6" r="9" />
        <path d="M58 41.5 Q60 39.5 62 41.5" stroke-linecap="round" />
      </g>
    {:else if stage >= 4}
      <path
        d={sparkle(60, 28, 5.5, 1.4)}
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

    <!-- museau, moustaches, joues, nez et bouche -->
    <ellipse cx="55.5" cy="54" rx="5.6" ry="4.4" fill={p.belly} />
    <ellipse cx="64.5" cy="54" rx="5.6" ry="4.4" fill={p.belly} />
    <ellipse cx="60" cy="58.5" rx="4" ry="2.6" fill={p.belly} />
    <g fill={ink}>
      <circle cx="54" cy="53.5" r=".75" /><circle cx="52.5" cy="56" r=".75" />
      <circle cx="66" cy="53.5" r=".75" /><circle cx="67.5" cy="56" r=".75" />
    </g>
    <path
      d="M50 54 L40 52 M50 56 L41 57.5 M70 54 L80 52 M70 56 L79 57.5"
      stroke={ink}
      stroke-width=".8"
      opacity=".55"
      stroke-linecap="round"
    />
    <ellipse cx="40.5" cy="51" rx="4.2" ry="2.5" fill="#E9897A" opacity=".5" />
    <ellipse cx="79.5" cy="51" rx="4.2" ry="2.5" fill="#E9897A" opacity=".5" />
    <path
      d="M56.2 49.2 Q60 48 63.8 49.2 Q62.5 52.4 60 53.2 Q57.5 52.4 56.2 49.2 Z"
      fill="#8A4436"
      stroke={ink}
      stroke-width="1"
      stroke-linejoin="round"
    />
    {#if stage === 0 && !sleepy}
      <path d="M57.5 57 Q60 61.5 62.5 57" fill="#D9665A" stroke={ink} stroke-width="1" />
    {/if}
    <path
      d="M60 53.2 V55.6 M60 55.6 Q57.4 58.6 54.6 56.6 M60 55.6 Q62.6 58.6 65.4 56.6"
      stroke={ink}
      stroke-width="1.5"
      fill="none"
      stroke-linecap="round"
    />
  </g>
</g>
