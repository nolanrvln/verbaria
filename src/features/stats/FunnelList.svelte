<script lang="ts">
  // Entonnoir des exercices : mots dont chaque exercice est retenu, présumés connus à part.
  import type { Texts } from '../../texts'
  import type { Funnel } from './register'

  let { funnel, texts }: { funnel: Funnel; texts: Texts } = $props()

  const max = $derived(Math.max(1, ...funnel.steps.map((s) => s.words)))
</script>

<section aria-labelledby="funnel-title">
  <h3 id="funnel-title">{texts.registerFunnel}</h3>
  <ol class="funnel" data-testid="funnel">
    {#each funnel.steps as step (step.exercise)}
      <li>
        <span>{texts.exerciseNames[step.exercise]}</span>
        <meter min="0" {max} value={step.words} aria-hidden="true"></meter>
        <span>{texts.registerWords(step.words)}</span>
      </li>
    {/each}
  </ol>
  {#if funnel.presumed > 0}
    <p class="muted" data-testid="presumed">{texts.registerPresumed(funnel.presumed)}</p>
  {/if}
</section>

<style>
  .funnel {
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.25rem;
  }
  .funnel li {
    display: grid;
    grid-template-columns: 8rem 1fr auto;
    gap: 0.5rem;
    align-items: center;
  }
  meter {
    width: 100%;
  }
</style>
