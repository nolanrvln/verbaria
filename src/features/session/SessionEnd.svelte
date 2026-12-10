<script lang="ts">
  // Fin de séance : la scène d'évolution s'il y en a une, puis le bilan.
  import type { Texts } from '../../texts'
  import EvolutionScene from '../familiar/EvolutionScene.svelte'
  import type { FamiliarState, SessionRewards } from '../familiar/store'
  import type { Tally } from './run.svelte'
  import SessionSummary from './SessionSummary.svelte'

  let {
    tally,
    rewards,
    familiar,
    texts,
    lowMotion,
    onhome
  }: {
    tally: Tally
    rewards: SessionRewards | null
    familiar: FamiliarState | null
    texts: Texts
    lowMotion: boolean
    onhome: () => void
  } = $props()

  let sceneDone = $state(false)
</script>

{#if familiar && rewards?.evolvedTo != null && !sceneDone}
  <EvolutionScene
    species={familiar.species}
    to={rewards.evolvedTo}
    chroma={familiar.row.chroma}
    name={familiar.row.name}
    {texts}
    {lowMotion}
    ondone={() => (sceneDone = true)}
  />
{:else}
  <SessionSummary {tally} {rewards} {familiar} {texts} {onhome} />
{/if}
