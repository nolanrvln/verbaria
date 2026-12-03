<script lang="ts">
  // État de l'avis sur le micro (D5), avec la possibilité de le revoir.
  import { db } from '../../db/db'
  import type { SettingsRow } from '../../db/types'
  import type { Texts } from '../../texts'
  import { resetMicNotice } from './store'

  let { notice, texts }: { notice: SettingsRow['micNotice']; texts: Texts } = $props()
</script>

<p>
  {texts.settingsMicState} :
  <span data-testid="mic-state">{texts.settingsMicStates[notice ?? 'unset']}</span>
</p>
{#if notice}
  <button type="button" class="secondary" onclick={() => resetMicNotice(db)}>
    {texts.settingsMicReset}
  </button>
{/if}
