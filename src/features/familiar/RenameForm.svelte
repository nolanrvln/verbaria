<script lang="ts">
  // Nom du familier, avec un bouton pour le renommer.
  import type { Lang } from '../../content/types'
  import { db } from '../../db/db'
  import type { Texts } from '../../texts'
  import { NAME_MAX, rename } from './store'

  let { lang, name, texts }: { lang: Lang; name: string; texts: Texts } = $props()

  let editing = $state(false)
  let draft = $state('')

  function open() {
    draft = name
    editing = true
  }

  async function save(e: SubmitEvent) {
    e.preventDefault()
    await rename(db, lang, draft)
    editing = false
  }
</script>

{#if editing}
  <form class="rename" onsubmit={save}>
    <label>
      {texts.nameLabel}
      <input
        bind:value={draft}
        maxlength={NAME_MAX}
        autocomplete="off"
        data-testid="rename-input"
      />
    </label>
    <div class="actions">
      <button type="submit">{texts.renameSave}</button>
      <button type="button" class="secondary" onclick={() => (editing = false)}>
        {texts.renameCancel}
      </button>
    </div>
  </form>
{:else}
  <div class="name">
    <h2 data-testid="familiar-name">{name}</h2>
    <button type="button" class="secondary" onclick={open}>{texts.rename}</button>
  </div>
{/if}

<style>
  .name {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    justify-content: center;
  }
  .name h2 {
    margin: 0;
  }
  .rename {
    display: grid;
    gap: 0.5rem;
  }
</style>
