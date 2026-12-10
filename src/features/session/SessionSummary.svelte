<script lang="ts">
  // Bilan de la séance ; puis la lumière gagnée par le familier, son évolution et son
  // nouveau chroma s'il y en a.
  import type { Texts } from '../../texts'
  import { SESSION_LIGHT } from '../familiar/light'
  import type { FamiliarState, SessionRewards } from '../familiar/store'
  import type { Tally } from './run.svelte'

  let {
    tally,
    rewards,
    familiar,
    texts,
    onhome
  }: {
    tally: Tally
    rewards: SessionRewards | null
    familiar: FamiliarState | null
    texts: Texts
    onhome: () => void
  } = $props()
</script>

<section class="summary" aria-labelledby="summary-title">
  <h2 id="summary-title">{texts.summaryTitle}</h2>
  <ul>
    <li>{texts.summaryAnswers(tally.answers)}</li>
    <li>{texts.summaryOk(tally.ok)}</li>
    <li>{texts.summaryClose(tally.close)}</li>
    <li>{texts.summaryWrong(tally.wrong)}</li>
    <li>{texts.summaryNew(tally.newWords)}</li>
    {#if tally.unlocked}<li>{texts.summaryUnlocked(tally.unlocked)}</li>{/if}
  </ul>
  {#if familiar && rewards}
    <ul class="familiar" data-testid="summary-familiar">
      <li data-testid="summary-light">{texts.summaryLight(tally.light + SESSION_LIGHT)}</li>
      {#if rewards.evolvedTo !== null}
        <li>
          {texts.summaryEvolved(familiar.row.name, texts.stageNames[rewards.evolvedTo] ?? '')}
        </li>
      {/if}
      {#if rewards.chroma !== null}
        <li>
          {texts.summaryChroma(
            texts.chromaNames[rewards.chroma] ?? '',
            texts.rarityNames[rewards.chroma] ?? ''
          )}
        </li>
      {/if}
    </ul>
  {/if}
  <button type="button" onclick={onhome}>{texts.backHome}</button>
</section>

<style>
  .familiar {
    color: #f3d27a;
  }
</style>
