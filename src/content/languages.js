// Registre des langues : contenu et moteur de conjugaison de chacune.
// Repris du prototype ; seule la dépendance à la langue active (../lang.js) a été retirée.
import * as es from './es/index.js'
import * as esConj from './es/conjugacion.js'
import * as it from './it/index.js'
import * as itConj from './it/coniugazione.js'

export const CONTENT = {
  es: { load: es.loadWords, version: es.CONTENT_VERSION },
  it: { load: it.loadWords, version: it.CONTENT_VERSION }
}

export const CONJ = { es: esConj, it: itConj }

/** Moteur de conjugaison d'une langue. */
export const conj = (lang) => CONJ[lang]

/** Langue d'un identifiant de mot (« it:la casa » → « it »), ou null. */
export const langOf = (wordId) =>
  wordId?.includes(':') ? wordId.slice(0, wordId.indexOf(':')) : null
