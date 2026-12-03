<script lang="ts">
  // Langue étudiée et son édition (liée à la langue, sans choix en V1).
  import { LANGS, type Lang } from '../../content/types'
  import { db } from '../../db/db'
  import type { Texts } from '../../texts'
  import { EDITION, setActiveLang } from '../session/store'

  let { lang, texts }: { lang: Lang | null; texts: Texts } = $props()
</script>

<fieldset>
  <legend>{texts.langLabel}</legend>
  {#each LANGS as l (l)}
    <label>
      <input
        type="radio"
        name="settings-lang"
        checked={l === lang}
        onchange={() => setActiveLang(db, l)}
      />
      {texts.langNames[l]}
    </label>
  {/each}
</fieldset>
{#if lang}
  <p>{texts.settingsEdition} : {texts.editionNames[EDITION[lang]]}</p>
  <p class="muted">{texts.settingsEditionNote}</p>
{/if}
