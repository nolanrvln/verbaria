<script lang="ts">
  // Première ouverture d'une langue : présentation de l'atlas, puis éveil du familier.
  // Une langue qui a déjà un profil (essais d'avant J2c) ne voit que l'éveil.
  import type { Lang } from '../../content/types'
  import type { Texts } from '../../texts'
  import AtlasIntro from './AtlasIntro.svelte'
  import AwakenCard from './AwakenCard.svelte'

  let {
    lang,
    texts,
    hasProfile,
    lowMotion
  }: { lang: Lang; texts: Texts; hasProfile: boolean; lowMotion: boolean } = $props()

  let atlasSeen = $state(false)
</script>

{#if hasProfile || atlasSeen}
  <AwakenCard {lang} {texts} {lowMotion} />
{:else}
  <AtlasIntro {texts} ondone={() => (atlasSeen = true)} />
{/if}
