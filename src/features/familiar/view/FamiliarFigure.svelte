<script lang="ts">
  // Interface stable du dessin du familier (D6) : seul point de contact avec le dessin.
  // Le dessin final (V2) ne remplacera que l'implémentation provisoire.
  import ProvisionalFigure from './provisional/ProvisionalFigure.svelte'
  import type { FigureProps } from './types'

  let props: FigureProps = $props()
</script>

<span
  class="familiar-figure"
  data-testid="familiar-figure"
  data-species={props.species}
  data-stage={props.stage}
  data-chroma={props.chroma}
  data-mood={props.mood}
  data-reaction={props.reaction}
>
  <ProvisionalFigure {...props} />
</span>

<style>
  .familiar-figure {
    display: inline-block;
    line-height: 0;
  }
</style>
