<script lang="ts">
  import type { Texts } from '../../texts'
  import type { Tally } from './run.svelte'

  let { tally, texts, onhome }: { tally: Tally; texts: Texts; onhome: () => void } = $props()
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
  <button type="button" onclick={onhome}>{texts.backHome}</button>
</section>
