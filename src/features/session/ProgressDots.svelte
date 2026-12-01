<script lang="ts">
  import type { Dot } from './run.svelte'

  let { dots, current, label }: { dots: readonly Dot[]; current: number; label: string } = $props()
</script>

<ol class="dots" aria-label={label}>
  {#each dots as dot, i (i)}
    <li class="dot {dot ?? 'todo'}" class:current={i === current} data-result={dot ?? 'todo'}></li>
  {/each}
</ol>
