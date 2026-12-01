<script lang="ts">
  import type { Texts } from '../../texts'

  let {
    texts,
    onconfirm,
    oncancel
  }: { texts: Texts; onconfirm: () => void; oncancel: () => void } = $props()
</script>

<div class="confirm" role="alertdialog" aria-labelledby="quit-title" aria-describedby="quit-body">
  <h2 id="quit-title">{texts.quitTitle}</h2>
  <p id="quit-body">{texts.quitBody}</p>
  <div class="actions">
    <button type="button" class="secondary" onclick={oncancel}>{texts.quitCancel}</button>
    <button type="button" onclick={onconfirm}>{texts.quitConfirm}</button>
  </div>
</div>
