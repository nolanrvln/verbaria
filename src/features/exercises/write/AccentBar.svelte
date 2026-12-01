<script lang="ts">
  // Touches des lettres accentuées, sous le champ. `pointerdown` + preventDefault : le champ
  // garde le focus, le clavier du téléphone ne se ferme pas.
  let {
    keys,
    label,
    disabled,
    oninsert
  }: { keys: readonly string[]; label: string; disabled: boolean; oninsert: (ch: string) => void } =
    $props()
</script>

<div class="accent-bar" role="toolbar" aria-label={label}>
  {#each keys as key (key)}
    <button
      type="button"
      class="secondary"
      {disabled}
      onpointerdown={(e) => e.preventDefault()}
      onclick={() => oninsert(key)}
    >
      {key}
    </button>
  {/each}
</div>
