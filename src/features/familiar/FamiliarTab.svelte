<script lang="ts">
  // Onglet Familier, sous-onglet Compagnon (V1) : le familier en grand, son nom, son chroma,
  // sa lumière, ce qui manque pour le stade suivant et les cinq stades.
  // Trésor, Boutique et garde-robe viendront en V2.
  import { liveQuery } from 'dexie'
  import { loadContent } from '../../content/load'
  import type { Lang } from '../../content/types'
  import { db } from '../../db/db'
  import type { Texts } from '../../texts'
  import NextStage from './NextStage.svelte'
  import RenameForm from './RenameForm.svelte'
  import StageStrip from './StageStrip.svelte'
  import { loadFamiliar, type FamiliarState } from './store'
  import FamiliarFigure from './view/FamiliarFigure.svelte'

  let {
    lang,
    texts,
    active,
    lowMotion
  }: { lang: Lang | null; texts: Texts; active: boolean; lowMotion: boolean } = $props()

  const familiars = liveQuery(() => db.familiars.toArray())
  let fam = $state<FamiliarState | null>(null)
  let loaded = $state(false)

  $effect(() => {
    void $familiars // recharge après un renommage
    if (!active || !lang) return
    let alive = true
    void loadContent(lang)
      .then((content) => loadFamiliar(db, content, Date.now()))
      .then((s) => {
        if (!alive) return
        fam = s
        loaded = true
      })
    return () => {
      alive = false
    }
  })
</script>

<main class="page familiar">
  <h1>{texts.tabNames.familiar}</h1>
  {#if lang && loaded && fam && fam.row.lang === lang}
    <div class="hero">
      <FamiliarFigure
        species={fam.species}
        stage={fam.row.stage}
        chroma={fam.row.chroma}
        mood={fam.asleep ? 'asleep' : 'awake'}
        reaction="none"
        accessory={null}
        size={180}
        {lowMotion}
      />
    </div>
    <RenameForm {lang} name={fam.row.name} {texts} />
    <p class="facts" data-testid="familiar-facts">
      {texts.speciesName} · {texts.stageNames[fam.row.stage]} ·
      {texts.awakenRarity(
        texts.chromaNames[fam.row.chroma] ?? '',
        texts.rarityNames[fam.row.chroma] ?? ''
      )}
    </p>
    <p data-testid="familiar-light">{texts.lightTotal(fam.light)}</p>
    <NextStage progress={fam.progress} {texts} />
    <StageStrip species={fam.species} stage={fam.row.stage} chroma={fam.row.chroma} {texts} />
  {:else if loaded || !lang}
    <p class="muted">{texts.noFamiliar}</p>
  {/if}
</main>

<style>
  .familiar {
    display: grid;
    gap: 0.75rem;
  }
  .hero {
    display: grid;
    place-items: center;
  }
  .facts {
    text-align: center;
    margin: 0;
  }
</style>
