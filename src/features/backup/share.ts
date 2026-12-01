export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled'

/** Partage le fichier si l'appareil le permet (Android, iPhone), sinon le télécharge. */
export async function shareOrDownload(
  file: File,
  nav: Navigator = navigator
): Promise<ShareOutcome> {
  if (typeof nav.canShare === 'function' && nav.canShare({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: file.name })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
      // Partage refusé par le système : on retombe sur le téléchargement.
    }
  }
  download(file)
  return 'downloaded'
}

function download(file: File) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
