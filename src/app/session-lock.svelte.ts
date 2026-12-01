// Indicateur global « séance en cours » : tant qu'il est levé, aucune mise à jour
// de l'appli ne peut s'appliquer (elle rechargerait la page en pleine séance).
let open = $state(0)

export const sessionLock = {
  get active() {
    return open > 0
  }
}

/** Lève l'indicateur ; la fonction renvoyée le rabaisse (une seule fois). */
export function beginSession(): () => void {
  open += 1
  let done = false
  return () => {
    if (done) return
    done = true
    open -= 1
  }
}
