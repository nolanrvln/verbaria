<script lang="ts">
  // Barres des 30 derniers jours (réponses, et justes en plein), avec un tableau accessible.
  import type { Texts } from '../../texts'
  import type { DayCount } from './register'

  let { days, texts }: { days: DayCount[]; texts: Texts } = $props()

  const W = 300
  const H = 100
  const max = $derived(Math.max(1, ...days.map((d) => d.answers)))
  const bar = $derived(W / Math.max(1, days.length))
  const h = (n: number) => (n / max) * H
</script>

<figure>
  <figcaption>{texts.registerChart}</figcaption>
  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={texts.registerChart}>
    {#each days as d, i (d.day)}
      <rect class="all" x={i * bar + 1} y={H - h(d.answers)} width={bar - 2} height={h(d.answers)}>
        <title>{texts.formatDay(d.day)} : {texts.registerChartLabel(d.answers, d.good)}</title>
      </rect>
      <rect class="good" x={i * bar + 1} y={H - h(d.good)} width={bar - 2} height={h(d.good)} />
    {/each}
  </svg>
  <details>
    <summary>{texts.registerTable}</summary>
    <table data-testid="register-table">
      <thead>
        <tr>
          <th scope="col">{texts.registerDay}</th>
          <th scope="col">{texts.registerAnswers}</th>
          <th scope="col">{texts.registerGood}</th>
        </tr>
      </thead>
      <tbody>
        {#each days as d (d.day)}
          <tr>
            <th scope="row">{texts.formatDay(d.day)}</th>
            <td>{d.answers}</td>
            <td>{d.good}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </details>
</figure>

<style>
  figure {
    margin: 0;
  }
  svg {
    width: 100%;
    height: auto;
  }
  .all {
    fill: #f1ead833;
  }
  .good {
    fill: #d8b86a;
  }
  table {
    border-collapse: collapse;
    width: 100%;
  }
  th,
  td {
    text-align: left;
    padding: 0.1rem 0.5rem;
  }
</style>
