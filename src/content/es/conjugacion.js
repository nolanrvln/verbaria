// Conjugaison espagnole — présent de l'indicatif (A1).
// Les verbes réguliers et à diphtongue sont générés par règle ; les irréguliers sont écrits en entier.

export const PERSONS = ['yo', 'tú', 'él / ella / usted', 'nosotros', 'vosotros', 'ellos / ellas / ustedes']
const REFLEXIVE = ['me', 'te', 'se', 'nos', 'os', 'se']

const ENDINGS = {
  ar: ['o', 'as', 'a', 'amos', 'áis', 'an'],
  er: ['o', 'es', 'e', 'emos', 'éis', 'en'],
  ir: ['o', 'es', 'e', 'imos', 'ís', 'en']
}

// Formes complètes des irréguliers (yo, tú, él, nosotros, vosotros, ellos)
const IRREGULAR = {
  ser: 'soy eres es somos sois son',
  estar: 'estoy estás está estamos estáis están',
  tener: 'tengo tienes tiene tenemos tenéis tienen',
  ir: 'voy vas va vamos vais van',
  hacer: 'hago haces hace hacemos hacéis hacen',
  saber: 'sé sabes sabe sabemos sabéis saben',
  conocer: 'conozco conoces conoce conocemos conocéis conocen',
  decir: 'digo dices dice decimos decís dicen',
  ver: 'veo ves ve vemos veis ven',
  dar: 'doy das da damos dais dan',
  venir: 'vengo vienes viene venimos venís vienen',
  salir: 'salgo sales sale salimos salís salen',
  poner: 'pongo pones pone ponemos ponéis ponen',
  conducir: 'conduzco conduces conduce conducimos conducís conducen',
  coger: 'cojo coges coge cogemos cogéis cogen',
  // A2
  traer: 'traigo traes trae traemos traéis traen',
  nacer: 'nazco naces nace nacemos nacéis nacen',
  elegir: 'elijo eliges elige elegimos elegís eligen',
  seguir: 'sigo sigues sigue seguimos seguís siguen',
  conseguir: 'consigo consigues consigue conseguimos conseguís consiguen',
  reír: 'río ríes ríe reímos reís ríen',
  freír: 'frío fríes fríe freímos freís fríen'
}

// Changement de voyelle du radical (sauf nosotros / vosotros)
const STEM_CHANGE = {
  querer: ['e', 'ie'], entender: ['e', 'ie'], cerrar: ['e', 'ie'], empezar: ['e', 'ie'], pensar: ['e', 'ie'],
  nevar: ['e', 'ie'],
  poder: ['o', 'ue'], volver: ['o', 'ue'], dormir: ['o', 'ue'], encontrar: ['o', 'ue'], costar: ['o', 'ue'],
  acostar: ['o', 'ue'], doler: ['o', 'ue'], llover: ['o', 'ue'],
  jugar: ['u', 'ue'],
  pedir: ['e', 'i'],
  // A2
  encender: ['e', 'ie'], perder: ['e', 'ie'], preferir: ['e', 'ie'], sentir: ['e', 'ie'], hervir: ['e', 'ie'],
  devolver: ['o', 'ue'], probar: ['o', 'ue'], recordar: ['o', 'ue'], morir: ['o', 'ue'],
  despedir: ['e', 'i'], repetir: ['e', 'i'], aprobar: ['o', 'ue'], vestir: ['e', 'i'], despertar: ['e', 'ie'],
  // B1-C1
  recomendar: ['e', 'ie'], comenzar: ['e', 'ie'], negar: ['e', 'ie'], sentar: ['e', 'ie'], atender: ['e', 'ie'],
  defender: ['e', 'ie'], invertir: ['e', 'ie'], divertir: ['e', 'ie'], convertir: ['e', 'ie'], advertir: ['e', 'ie'],
  sugerir: ['e', 'ie'], mentir: ['e', 'ie'], consentir: ['e', 'ie'], requerir: ['e', 'ie'], gobernar: ['e', 'ie'],
  manifestar: ['e', 'ie'], confesar: ['e', 'ie'], calentar: ['e', 'ie'], fregar: ['e', 'ie'], tender: ['e', 'ie'],
  resolver: ['o', 'ue'], contar: ['o', 'ue'], mostrar: ['o', 'ue'], demostrar: ['o', 'ue'], soler: ['o', 'ue'],
  mover: ['o', 'ue'], promover: ['o', 'ue'], acordar: ['o', 'ue'], soñar: ['o', 'ue'], colgar: ['o', 'ue'],
  rogar: ['o', 'ue'], forzar: ['o', 'ue'], reforzar: ['o', 'ue'], envolver: ['o', 'ue'], renovar: ['o', 'ue'],
  comprobar: ['o', 'ue'], volar: ['o', 'ue'], sonar: ['o', 'ue'], torcer: ['o', 'ue'], absolver: ['o', 'ue'],
  medir: ['e', 'i'], servir: ['e', 'i'], impedir: ['e', 'i'], competir: ['e', 'i'], corregir: ['e', 'i'],
  perseguir: ['e', 'i'], conseguir: ['e', 'i'], elegir: ['e', 'i'], seguir: ['e', 'i'], gemir: ['e', 'i'],
  rendir: ['e', 'i'], derretir: ['e', 'i'], concebir: ['e', 'i'], reñir: ['e', 'i'], inferir: ['e', 'ie']
}

// Verbes composés : pro-poner, man-tener, pre-venir, des-hacer, pre-decir, a-traer, son-reír…
const COMPOUND_ROOTS = ['poner', 'tener', 'venir', 'hacer', 'decir', 'traer', 'reír', 'salir', 'valer', 'caer']
function splitCompound(base) {
  for (const root of COMPOUND_ROOTS) {
    if (base !== root && base.endsWith(root)) return [base.slice(0, -root.length), root]
  }
  return null
}

// Verbes exclus des exercices de conjugaison (construction particulière)
const SKIP = new Set(['hay', 'gustar', 'tener que', 'doler', 'llover', 'nevar'])

function replaceLast(str, from, to) {
  const i = str.lastIndexOf(from)
  return i < 0 ? str : str.slice(0, i) + to + str.slice(i + from.length)
}

/** Renvoie les 6 formes du présent, ou null si le verbe n'est pas conjugable en exercice. */
export function presente(infinitive) {
  if (SKIP.has(infinitive)) return null
  const reflexive = infinitive.endsWith('se')
  const base = reflexive ? infinitive.slice(0, -2) : infinitive

  let forms
  const comp = splitCompound(base)
  if (IRREGULAR[base]) {
    forms = IRREGULAR[base].split(' ')
  } else if (comp && (IRREGULAR[comp[1]] || EXTRA_PRESENT[comp[1]])) {
    forms = (IRREGULAR[comp[1]] || EXTRA_PRESENT[comp[1]]).split(' ').map(f => comp[0] + f)
  } else if (EXTRA_PRESENT[base]) {
    forms = EXTRA_PRESENT[base].split(' ')
  } else {
    const group = base.slice(-2)
    const endings = ENDINGS[group]
    if (!endings) return null
    const stem = base.slice(0, -2)
    const change = STEM_CHANGE[base]
    const uir = /[^g]uir$/.test(base) // construir : construyo, construyes…
    forms = endings.map((e, i) => {
      let s = change && i !== 3 && i !== 4 ? replaceLast(stem, change[0], change[1]) : stem
      if (uir && i !== 3 && i !== 4) s += 'y'
      if (i === 0) {
        if (/[aeiou]c(er|ir)$/.test(base)) s = s.slice(0, -1) + 'zc'      // parezco, produzco
        else if (/[^aeiou]c(er|ir)$/.test(base)) s = s.slice(0, -1) + 'z' // convenzo, tuerzo
        else if (/g(er|ir)$/.test(base)) s = s.slice(0, -1) + 'j'         // protejo, corrijo
        else if (/guir$/.test(base)) s = s.slice(0, -1)                   // distingo, persigo
      }
      return s + e
    })
  }
  return reflexive ? forms.map((f, i) => `${REFLEXIVE[i]} ${f}`) : forms
}

// Autres irréguliers du présent (et racines des composés)
const EXTRA_PRESENT = {
  valer: 'valgo vales vale valemos valéis valen',
  caer: 'caigo caes cae caemos caéis caen',
  oír: 'oigo oyes oye oímos oís oyen',
  caber: 'quepo cabes cabe cabemos cabéis caben',
  huir: 'huyo huyes huye huimos huis huyen',
  enviar: 'envío envías envía enviamos enviáis envían',
  confiar: 'confío confías confía confiamos confiáis confían',
  actuar: 'actúo actúas actúa actuamos actuáis actúan',
  reunir: 'reúno reúnes reúne reunimos reunís reúnen',
  prohibir: 'prohíbo prohíbes prohíbe prohibimos prohibís prohíben',
  continuar: 'continúo continúas continúa continuamos continuáis continúan',
  graduar: 'gradúo gradúas gradúa graduamos graduáis gradúan',
  evaluar: 'evalúo evalúas evalúa evaluamos evaluáis evalúan',
  situar: 'sitúo sitúas sitúa situamos situáis sitúan',
  enfriar: 'enfrío enfrías enfría enfriamos enfriáis enfrían',
  criar: 'crío crías cría criamos criáis crían',
  vaciar: 'vacío vacías vacía vaciamos vaciáis vacían',
  ampliar: 'amplío amplías amplía ampliamos ampliáis amplían',
  guiar: 'guío guías guía guiamos guiáis guían',
  atenuar: 'atenúo atenúas atenúa atenuamos atenuáis atenúan',
  liar: 'lío lías lía liamos liais lían'
}

// ===================== Passé (A2) =====================

export const TENSES = {
  presente: 'présent',
  perfecto: 'passé composé (pretérito perfecto)',
  indefinido: 'passé simple (pretérito indefinido)',
  imperfecto: 'imparfait (pretérito imperfecto)',
  futuro: 'futur',
  condicional: 'conditionnel',
  imperativo: 'impératif',
  subjuntivo: 'subjonctif présent',
  pluscuamperfecto: 'plus-que-parfait',
  subjImperfecto: 'subjonctif imparfait',
  futuroPerfecto: 'futur antérieur',
  condicionalPerfecto: 'conditionnel passé',
  subjPerfecto: 'subjonctif passé',
  subjPluscuamperfecto: 'subjonctif plus-que-parfait'
}

// Temps introduits à chaque palier du CECRL (cumulatifs)
export const TENSES_BY_LEVEL = {
  A1: ['presente'],
  A2: ['perfecto', 'indefinido', 'imperfecto'],
  B1: ['futuro', 'condicional', 'imperativo', 'subjuntivo', 'pluscuamperfecto'],
  B2: ['subjImperfecto', 'futuroPerfecto', 'condicionalPerfecto', 'subjPerfecto'],
  C1: ['subjPluscuamperfecto']
}
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']

/** Temps travaillés jusqu'à un niveau donné inclus. */
export function tensesUpTo(level) {
  const out = []
  for (const l of LEVELS) {
    out.push(...TENSES_BY_LEVEL[l])
    if (l === level) break
  }
  return out
}

const HABER = ['he', 'has', 'ha', 'hemos', 'habéis', 'han']

const IRREGULAR_PARTICIPLE = {
  hacer: 'hecho', decir: 'dicho', ver: 'visto', poner: 'puesto', escribir: 'escrito', abrir: 'abierto',
  volver: 'vuelto', devolver: 'devuelto', romper: 'roto', morir: 'muerto', freír: 'frito',
  leer: 'leído', traer: 'traído', creer: 'creído', reír: 'reído', ir: 'ido', ser: 'sido'
}

export function participle(infinitive) {
  const base = infinitive.endsWith('se') ? infinitive.slice(0, -2) : infinitive
  if (IRREGULAR_PARTICIPLE[base]) return IRREGULAR_PARTICIPLE[base]
  if (base.endsWith('olver')) return base.slice(0, -5) + 'uelto'           // resuelto, envuelto
  for (const root of ['poner', 'hacer', 'decir', 'escribir', 'cubrir', 'ver', 'abrir', 'romper']) {
    const irr = IRREGULAR_PARTICIPLE[root] ?? { cubrir: 'cubierto' }[root]
    if (base.endsWith(root) && base !== root && irr) return base.slice(0, -root.length) + irr
  }
  if (/[aeo](er|ír)$/.test(base)) return base.slice(0, -2) + 'ído'        // leído, caído, oído
  const g = base.slice(-2)
  return base.slice(0, -2) + (g === 'ar' ? 'ado' : 'ido')
}

/** Pretérito perfecto : haber au présent + participe (« me he levantado »). */
export function perfecto(infinitive) {
  if (SKIP.has(infinitive)) return null
  const reflexive = infinitive.endsWith('se')
  const p = participle(infinitive)
  return HABER.map((h, i) => (reflexive ? `${REFLEXIVE[i]} ` : '') + `${h} ${p}`)
}

const INDEF_IRREGULAR = {
  ser: 'fui fuiste fue fuimos fuisteis fueron',
  ir: 'fui fuiste fue fuimos fuisteis fueron',
  estar: 'estuve estuviste estuvo estuvimos estuvisteis estuvieron',
  tener: 'tuve tuviste tuvo tuvimos tuvisteis tuvieron',
  hacer: 'hice hiciste hizo hicimos hicisteis hicieron',
  poder: 'pude pudiste pudo pudimos pudisteis pudieron',
  poner: 'puse pusiste puso pusimos pusisteis pusieron',
  decir: 'dije dijiste dijo dijimos dijisteis dijeron',
  venir: 'vine viniste vino vinimos vinisteis vinieron',
  querer: 'quise quisiste quiso quisimos quisisteis quisieron',
  saber: 'supe supiste supo supimos supisteis supieron',
  dar: 'di diste dio dimos disteis dieron',
  ver: 'vi viste vio vimos visteis vieron',
  traer: 'traje trajiste trajo trajimos trajisteis trajeron',
  conducir: 'conduje condujiste condujo condujimos condujisteis condujeron',
  reír: 'reí reíste rio reímos reísteis rieron',
  freír: 'freí freíste frio freímos freísteis frieron',
  leer: 'leí leíste leyó leímos leísteis leyeron',
  creer: 'creí creíste creyó creímos creísteis creyeron',
  liar: 'lie liaste lio liamos liasteis liaron'
}

const INDEF_END = {
  ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'],
  er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
  ir: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron']
}

// Verbes en -ir à diphtongue : la voyelle change aussi aux 3es personnes (pidió, durmió)
const IR_3RD_CHANGE = {
  pedir: ['e', 'i'], despedir: ['e', 'i'], sentir: ['e', 'i'], preferir: ['e', 'i'], seguir: ['e', 'i'],
  conseguir: ['e', 'i'], elegir: ['e', 'i'], hervir: ['e', 'i'], repetir: ['e', 'i'], vestir: ['e', 'i'], dormir: ['o', 'u'], morir: ['o', 'u'],
  invertir: ['e', 'i'], divertir: ['e', 'i'], convertir: ['e', 'i'], advertir: ['e', 'i'], sugerir: ['e', 'i'],
  mentir: ['e', 'i'], consentir: ['e', 'i'], requerir: ['e', 'i'], medir: ['e', 'i'], servir: ['e', 'i'],
  impedir: ['e', 'i'], competir: ['e', 'i'], corregir: ['e', 'i'], perseguir: ['e', 'i'], gemir: ['e', 'i'],
  rendir: ['e', 'i'], derretir: ['e', 'i'], concebir: ['e', 'i'], reñir: ['e', 'i'], inferir: ['e', 'i']
}

/** Pretérito indefinido. */
export function indefinido(infinitive) {
  if (SKIP.has(infinitive)) return null
  const reflexive = infinitive.endsWith('se')
  const base = reflexive ? infinitive.slice(0, -2) : infinitive
  let forms
  const comp = splitCompound(base)
  if (INDEF_IRREGULAR[base]) {
    forms = INDEF_IRREGULAR[base].split(' ')
  } else if (comp && INDEF_IRREGULAR[comp[1]]) {
    // sonreír : « rio » monosyllabe devient « sonrió »
    forms = INDEF_IRREGULAR[comp[1]].split(' ').map(f => comp[0] + (comp[1] === 'reír' && f === 'rio' ? 'rió' : f))
  } else if (base.endsWith('ducir')) {
    const st = base.slice(0, -3) + 'j'                                          // produje, tradujo
    forms = ['e', 'iste', 'o', 'imos', 'isteis', 'eron'].map(e => st + e)
  } else if (/[^g]uir$|[aeo](er|ír)$/.test(base) || base === 'oír') {
    const st = base.slice(0, -2)                                                // construyó, cayó, oyó
    const acc = /[aeo](er|ír)$/.test(base) || base === 'oír'
    const end = acc ? ['í', 'íste', 'yó', 'ímos', 'ísteis', 'yeron'] : ['í', 'iste', 'yó', 'imos', 'isteis', 'yeron']
    forms = end.map(e => st + e)
  } else {
    const g = base.slice(-2)
    const end = INDEF_END[g]
    if (!end) return null
    const stem = base.slice(0, -2)
    const ch = IR_3RD_CHANGE[base]
    forms = end.map((e, i) => {
      let s = ch && (i === 2 || i === 5) ? replaceLast(stem, ch[0], ch[1]) : stem
      // Orthographe de la 1re personne : busqué, pagué, empecé
      if (i === 0 && g === 'ar') {
        if (s.endsWith('c')) s = s.slice(0, -1) + 'qu'
        else if (s.endsWith('g')) s = s + 'u'
        else if (s.endsWith('z')) s = s.slice(0, -1) + 'c'
      }
      return s + e
    })
  }
  return reflexive ? forms.map((f, i) => `${REFLEXIVE[i]} ${f}`) : forms
}

// Imparfait : seuls ser, ir et ver sont irréguliers
const IMPERF_IRREGULAR = {
  ser: 'era eras era éramos erais eran',
  ir: 'iba ibas iba íbamos ibais iban',
  ver: 'veía veías veía veíamos veíais veían'
}
const IMPERF_END = {
  ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'],
  er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  ir: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían']
}

/** Pretérito imperfecto. */
export function imperfecto(infinitive) {
  if (SKIP.has(infinitive)) return null
  const reflexive = infinitive.endsWith('se')
  const base = reflexive ? infinitive.slice(0, -2) : infinitive
  let forms
  if (IMPERF_IRREGULAR[base]) forms = IMPERF_IRREGULAR[base].split(' ')
  else {
    // reír / freír : radical « re- / fre- » (reía, freía)
    const g = base.endsWith('ír') ? 'ir' : base.slice(-2)
    const end = IMPERF_END[g]
    if (!end) return null
    forms = end.map(e => base.slice(0, -2) + e)
  }
  return reflexive ? forms.map((f, i) => `${REFLEXIVE[i]} ${f}`) : forms
}

// ===================== Futur et conditionnel (B1) =====================

const FUT_STEM = {
  tener: 'tendr', poner: 'pondr', salir: 'saldr', venir: 'vendr', poder: 'podr', saber: 'sabr',
  haber: 'habr', querer: 'querr', hacer: 'har', decir: 'dir', caber: 'cabr', valer: 'valdr',
  componer: 'compondr', mantener: 'mantendr', obtener: 'obtendr', proponer: 'propondr',
  suponer: 'supondr', convenir: 'convendr', deshacer: 'deshar', contener: 'contendr', detener: 'detendr',
  prevenir: 'prevendr', sostener: 'sostendr', disponer: 'dispondr', satisfacer: 'satisfar'
}
const FUT_END = ['é', 'ás', 'á', 'emos', 'éis', 'án']
const COND_END = ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían']

const unaccent = s => s.replace('í', 'i')
const splitRefl = inf => (inf.endsWith('se') ? [inf.slice(0, -2), true] : [inf, false])
const withRefl = (forms, refl) => (refl ? forms.map((f, i) => `${REFLEXIVE[i]} ${f}`) : forms)

function simpleFrom(infinitive, endings) {
  if (SKIP.has(infinitive)) return null
  const [base, refl] = splitRefl(infinitive)
  if (!/(ar|er|ir|ír)$/.test(base)) return null
  const stem = FUT_STEM[base] ?? unaccent(base)
  return withRefl(endings.map(e => stem + e), refl)
}
export const futuro = inf => simpleFrom(inf, FUT_END)
export const condicional = inf => simpleFrom(inf, COND_END)

// ===================== Subjonctif présent (B1) =====================

const SUBJ_IRREGULAR = {
  ser: 'sea seas sea seamos seáis sean',
  estar: 'esté estés esté estemos estéis estén',
  ir: 'vaya vayas vaya vayamos vayáis vayan',
  saber: 'sepa sepas sepa sepamos sepáis sepan',
  dar: 'dé des dé demos deis den',
  haber: 'haya hayas haya hayamos hayáis hayan',
  caber: 'quepa quepas quepa quepamos quepáis quepan',
  reír: 'ría rías ría riamos riais rían',
  freír: 'fría frías fría friamos friais frían',
  liar: 'líe líes líe liemos lieis líen'
}

// Orthographe devant e : busque, pague, empiece ; devant a : siga (gu → g)
function spell(stem, vowel) {
  if (vowel === 'e') {
    if (stem.endsWith('c')) return stem.slice(0, -1) + 'qu'
    if (stem.endsWith('g')) return stem + 'u'
    if (stem.endsWith('z')) return stem.slice(0, -1) + 'c'
  } else if (stem.endsWith('gu')) return stem.slice(0, -1)
  return stem
}

export function subjuntivo(infinitive) {
  if (SKIP.has(infinitive)) return null
  const [base, refl] = splitRefl(infinitive)
  if (SUBJ_IRREGULAR[base]) return withRefl(SUBJ_IRREGULAR[base].split(' '), refl)
  const pres = presente(base)
  if (!pres) return null
  const yo = pres[0]
  if (!yo.endsWith('o')) return null
  const vowel = base.endsWith('ar') ? 'e' : 'a'
  const end = vowel === 'e' ? ['e', 'es', 'e', 'emos', 'éis', 'en'] : ['a', 'as', 'a', 'amos', 'áis', 'an']
  const yoStem = spell(yo.slice(0, -1), vowel)
  // nosotros / vosotros : même radical que « yo » (tengamos, conozcamos, caigamos), sans accent (enviemos),
  // sauf verbes à diphtongue : radical de l'infinitif (pensemos), avec alternance pour les -ir (pidamos, durmamos)
  let nv
  if (STEM_CHANGE[base]) {
    nv = base.slice(0, -2)
    const ch = IR_3RD_CHANGE[base]
    if (ch) nv = replaceLast(nv, ch[0], ch[1])
    if (/(ger|gir)$/.test(base)) nv = nv.slice(0, -1) + 'j'                // elijamos, corrijamos
  } else {
    nv = yo.slice(0, -1).normalize('NFD').replace(/[\u0301]/g, '').normalize('NFC')
  }
  nv = spell(nv, vowel)                                                     // empecemos, sigamos
  return withRefl(end.map((e, i) => (i === 3 || i === 4 ? nv : yoStem) + e), refl)
}

// ===================== Impératif affirmatif (B1) =====================
// Formes : [—, tú, usted, nosotros, vosotros, ustedes] ; pas d'impératif à la 1re personne.

const IMP_TU = { ser: 'sé', ir: 've', tener: 'ten', poner: 'pon', venir: 'ven', salir: 'sal', hacer: 'haz', decir: 'di' }

export function imperativo(infinitive) {
  const [base, refl] = splitRefl(infinitive)
  // Les impératifs pronominaux déplacent le pronom et l'accent (levántate) : exclus des exercices
  if (refl || SKIP.has(infinitive)) return null
  const pres = presente(base)
  const subj = subjuntivo(base)
  if (!pres || !subj) return null
  const comp = splitCompound(base)
  const ACC = { ten: 'tén', pon: 'pón', ven: 'vén', sal: 'sál' }
  let tu = IMP_TU[base] ?? pres[2]
  if (comp && IMP_TU[comp[1]]) tu = comp[1] === 'decir' ? pres[2] : comp[0] + (ACC[IMP_TU[comp[1]]] ?? IMP_TU[comp[1]])
  const vos = base === 'ir' ? 'id' : base.slice(0, -1) + 'd' // reíd, freíd gardent l'accent
  return [null, tu, subj[2], subj[3], vos, subj[5]]
}

// ===================== Subjonctif imparfait (B2) =====================
// Dérivé de la 3e personne du pluriel de l'indefinido : hablaron → hablara, habláramos

const ACCENT = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }
export function subjImperfecto(infinitive) {
  const [base, refl] = splitRefl(infinitive)
  if (SKIP.has(infinitive)) return null
  const ind = indefinido(base)
  if (!ind) return null
  const stem = ind[5].replace(/ron$/, '')
  const accented = stem.slice(0, -1) + (ACCENT[stem.slice(-1)] ?? stem.slice(-1))
  const forms = ['ra', 'ras', 'ra', 'ramos', 'rais', 'ran'].map((e, i) => (i === 3 ? accented : stem) + e)
  return withRefl(forms, refl)
}

// ===================== Temps composés (B1 à C1) =====================

const AUX = {
  pluscuamperfecto: ['había', 'habías', 'había', 'habíamos', 'habíais', 'habían'],
  futuroPerfecto: ['habré', 'habrás', 'habrá', 'habremos', 'habréis', 'habrán'],
  condicionalPerfecto: ['habría', 'habrías', 'habría', 'habríamos', 'habríais', 'habrían'],
  subjPerfecto: ['haya', 'hayas', 'haya', 'hayamos', 'hayáis', 'hayan'],
  subjPluscuamperfecto: ['hubiera', 'hubieras', 'hubiera', 'hubiéramos', 'hubierais', 'hubieran']
}

function compuesto(infinitive, tense) {
  if (SKIP.has(infinitive)) return null
  const [, refl] = splitRefl(infinitive)
  const p = participle(infinitive)
  return AUX[tense].map((h, i) => (refl ? `${REFLEXIVE[i]} ` : '') + `${h} ${p}`)
}

/** Formes d'un verbe à un temps donné (6 personnes ; l'impératif a null pour « yo »). */
export function conjugate(infinitive, tense = 'presente') {
  switch (tense) {
    case 'perfecto': return perfecto(infinitive)
    case 'indefinido': return indefinido(infinitive)
    case 'imperfecto': return imperfecto(infinitive)
    case 'futuro': return futuro(infinitive)
    case 'condicional': return condicional(infinitive)
    case 'subjuntivo': return subjuntivo(infinitive)
    case 'imperativo': return imperativo(infinitive)
    case 'subjImperfecto': return subjImperfecto(infinitive)
    default:
      if (AUX[tense]) return compuesto(infinitive, tense)
      return presente(infinitive)
  }
}
