<script lang="ts">
  // Accès provisoire à la séance de comètes (la Nuit le remplacera en J2b) : visible à
  // partir de 3 comètes.
  import { liveQuery } from 'dexie'
  import { loadContent } from '../../content/load'
  import type { Lang } from '../../content/types'
  import { db } from '../../db/db'
  import { textsFor } from '../../texts'
  import { countComets, EDITION } from './store'

  /** Comètes à partir desquelles le bouton apparaît. */
  const MIN_COMETS = 3

  let { lang, onstart }: { lang: Lang; onstart: () => void } = $props()
  const texts = $derived(textsFor(EDITION[lang]))
  const count = $derived(liveQuery(async () => countComets(db, await loadContent(lang))))
</script>

{#if ($count ?? 0) >= MIN_COMETS}
  <button type="button" class="secondary comets" data-testid="comets" onclick={onstart}>
    {texts.comets($count ?? 0)}
  </button>
{/if}
