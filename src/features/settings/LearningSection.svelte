<script lang="ts">
  // Réglages d'apprentissage de la langue : mots nouveaux, plafond de révisions, test.
  import { db } from '../../db/db'
  import type { ProfileRow } from '../../db/types'
  import type { Texts } from '../../texts'
  import { PREF_LIMITS } from '../srs/queue'
  import { savePrefs } from './store'

  let {
    profile,
    texts,
    onplacement
  }: { profile: ProfileRow; texts: Texts; onplacement: () => void } = $props()

  const save = (key: 'newPerDay' | 'maxReviews', e: Event) =>
    savePrefs(db, profile.lang, { [key]: Number((e.currentTarget as HTMLInputElement).value) })
</script>

<label>
  {texts.settingsNewPerDay}
  <input
    type="number"
    data-testid="new-per-day"
    min={PREF_LIMITS.newPerDay.min}
    max={PREF_LIMITS.newPerDay.max}
    value={profile.prefs.newPerDay}
    onchange={(e) => save('newPerDay', e)}
  />
</label>
<label>
  {texts.settingsMaxReviews}
  <input
    type="number"
    min={PREF_LIMITS.maxReviews.min}
    max={PREF_LIMITS.maxReviews.max}
    step="10"
    value={profile.prefs.maxReviews}
    onchange={(e) => save('maxReviews', e)}
  />
</label>
<button type="button" class="secondary" onclick={onplacement}>{texts.placementRetake}</button>
