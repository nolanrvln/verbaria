<script lang="ts">
  // Dessin provisoire (V1) : le dessin en code du prototype, lynx ou chevêche, 5 stades,
  // 3 chromas, sommeil et réactions. Le dessin final (V2) ne remplacera que ce dossier.
  import type { FigureProps } from '../types'
  import LynxBody from './lynx/LynxBody.svelte'
  import LynxHead from './lynx/LynxHead.svelte'
  import './motion.css'
  import OwlBody from './owl/OwlBody.svelte'
  import OwlHead from './owl/OwlHead.svelte'
  import { PALETTES } from './palette'

  let { species, stage, chroma, mood, reaction, size, lowMotion }: FigureProps = $props()

  const p = $derived(PALETTES[species][chroma])
  const sleepy = $derived(mood === 'asleep')
  const animated = $derived(!lowMotion)
</script>

<svg
  viewBox="0 0 120 120"
  width={size}
  height={size}
  overflow="visible"
  aria-hidden="true"
  class="figure"
  class:react-ok={animated && (reaction === 'ok' || reaction === 'evolution')}
  class:react-close={animated && reaction === 'close'}
  class:react-wrong={animated && reaction === 'wrong'}
>
  <ellipse cx="60" cy="112" rx="30" ry="4" fill="#0001" />
  {#if species === 'lynx'}
    <LynxBody {stage} {p} {sleepy} {animated} />
    <LynxHead {stage} {p} {sleepy} {animated} />
  {:else}
    <OwlBody {stage} {p} {sleepy} {animated} />
    <OwlHead {stage} {p} {sleepy} {animated} />
  {/if}
  {#if sleepy}
    <g class="zzz" class:still={!animated} fill="#C9B48A" font-size="12">
      <text x="92" y="34">z</text><text x="100" y="24" font-size="9">z</text>
      <text x="106" y="16" font-size="7">z</text>
    </g>
  {/if}
</svg>

<style>
  .figure {
    transform-origin: 50% 92%;
  }
  .react-ok {
    animation: hop 0.6s cubic-bezier(0.3, 1.5, 0.5, 1);
  }
  @keyframes hop {
    30% {
      transform: translateY(-12%) scale(1.04, 0.96);
    }
    55% {
      transform: translateY(0) scale(1.06, 0.92);
    }
    75% {
      transform: scale(0.98, 1.03);
    }
  }
  .react-close {
    animation: tilt 0.6s ease-in-out;
  }
  @keyframes tilt {
    30% {
      transform: rotate(-7deg);
    }
    65% {
      transform: rotate(5deg);
    }
  }
  .react-wrong {
    animation: droop 0.7s ease-in-out;
  }
  @keyframes droop {
    20% {
      transform: translateX(-4%) scale(1, 0.96);
    }
    40% {
      transform: translateX(4%) scale(1, 0.96);
    }
    60% {
      transform: translateX(-2%) scale(1, 0.97);
    }
  }
  .zzz text {
    font-family: var(--font-title, serif);
    animation: zz 3s ease-in-out infinite;
    opacity: 0;
  }
  .zzz.still text {
    animation: none;
    opacity: 0.9;
  }
  .zzz text:nth-child(2) {
    animation-delay: 0.6s;
  }
  .zzz text:nth-child(3) {
    animation-delay: 1.2s;
  }
  @keyframes zz {
    0% {
      opacity: 0;
      transform: translate(0, 4px);
    }
    30%,
    70% {
      opacity: 0.9;
    }
    100% {
      opacity: 0;
      transform: translate(6px, -8px);
    }
  }
</style>
