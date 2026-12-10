<script lang="ts">
  // Éveil du familier : chroma tiré au sort (montré avant de valider), nom proposé et modifiable.
  import { untrack } from 'svelte'
  import type { Lang } from '../../content/types'
  import { db } from '../../db/db'
  import type { Texts } from '../../texts'
  import { rollChroma } from './chroma'
  import { SPECIES_OF } from './species'
  import { awaken, NAME_MAX } from './store'
  import FamiliarFigure from './view/FamiliarFigure.svelte'

  let { lang, texts, lowMotion }: { lang: Lang; texts: Texts; lowMotion: boolean } = $props()

  const chroma = rollChroma(Math.random)
  // Nom proposé : celui du premier stade, dans l'édition de la langue
  let name = $state(untrack(() => texts.stageNames[0] ?? ''))
  let busy = $state(false)

  async function submit(e: SubmitEvent) {
    e.preventDefault()
    if (busy) return
    busy = true
    await awaken(db, lang, name || (texts.stageNames[0] ?? ''), chroma, Date.now())
  }
</script>

<form class="awaken" data-testid="awaken" onsubmit={submit}>
  <h2>{texts.awakenTitle}</h2>
  <FamiliarFigure
    species={SPECIES_OF[lang]}
    stage={0}
    {chroma}
    mood="awake"
    reaction="evolution"
    accessory={null}
    size={160}
    {lowMotion}
  />
  <p data-testid="awaken-chroma">
    {texts.awakenRarity(texts.chromaNames[chroma] ?? '', texts.rarityNames[chroma] ?? '')}
  </p>
  <label>
    {texts.nameLabel}
    <input bind:value={name} maxlength={NAME_MAX} autocomplete="off" />
  </label>
  <button type="submit" disabled={busy}>{texts.awaken}</button>
</form>

<style>
  .awaken {
    display: grid;
    gap: 0.75rem;
    justify-items: center;
    text-align: center;
  }
  label {
    display: grid;
    gap: 0.25rem;
  }
</style>
