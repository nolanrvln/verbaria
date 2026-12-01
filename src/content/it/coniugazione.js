// Conjugaison italienne, de l'A1 au C1. Même interface que la conjugaison espagnole.
// Règles générales + tables d'irréguliers ; les verbes composés (proporre, mantenere, riuscire…) héritent de leur racine.

export const PERSONS = ['io', 'tu', 'lui / lei', 'noi', 'voi', 'loro']
const RIFL = ['mi', 'ti', 'si', 'ci', 'vi', 'si']

export const TENSES = {
  presente: 'présent',
  passatoProssimo: 'passé composé (passato prossimo)',
  imperfetto: 'imparfait',
  futuro: 'futur',
  condizionale: 'conditionnel',
  imperativo: 'impératif',
  congiuntivo: 'subjonctif présent',
  trapassato: 'plus-que-parfait (trapassato prossimo)',
  passatoRemoto: 'passé simple (passato remoto)',
  congImperfetto: 'subjonctif imparfait',
  condPassato: 'conditionnel passé',
  futAnteriore: 'futur antérieur',
  congPassato: 'subjonctif passé',
  congTrapassato: 'subjonctif plus-que-parfait'
}

export const TENSES_BY_LEVEL = {
  A1: ['presente'],
  A2: ['passatoProssimo', 'imperfetto', 'futuro'],
  B1: ['condizionale', 'imperativo', 'congiuntivo', 'trapassato'],
  B2: ['passatoRemoto', 'congImperfetto', 'condPassato', 'futAnteriore', 'congPassato'],
  C1: ['congTrapassato']
}
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']

export function tensesUpTo(level) {
  const out = []
  for (const l of LEVELS) {
    out.push(...TENSES_BY_LEVEL[l])
    if (l === level) break
  }
  return out
}

// Verbes non conjugués en exercice (impersonnels ou construction particulière)
const SKIP = new Set(['c’è', 'bisogna', 'piovere', 'nevicare', 'esserci', 'volerci'])

// ---------- outils ----------
const refl = inf => {
  if (/(arsi|ersi|irsi|orsi|ursi)$/.test(inf)) return [inf.slice(0, -2) + 'e', true] // alzarsi → alzare
  return [inf, false]
}
const withRefl = (forms, r) => (r ? forms.map((f, i) => (f ? `${RIFL[i]} ${f}` : f)) : forms)
const group = base => (base.endsWith('are') ? 'are' : base.endsWith('ere') ? 'ere' : base.endsWith('ire') ? 'ire' : base.endsWith('rre') ? 'rre' : null)

// Racines des composés : pro-porre, man-tenere, ri-uscire, pro-durre, ri-fare, con-traddire…
const ROOTS = ['porre', 'tenere', 'venire', 'durre', 'fare', 'dire', 'uscire', 'trarre', 'mettere', 'prendere',
  'scrivere', 'vedere', 'muovere', 'correre', 'cogliere', 'togliere', 'chiedere', 'giungere', 'ridere', 'dividere',
  'cludere', 'scendere', 'cadere', 'rimanere', 'parire', 'apparire', 'sistere', 'mettere', 'solvere', 'stringere',
  'struggere', 'primere', 'cedere', 'correggere', 'leggere', 'rompere', 'spendere', 'tendere', 'fendere', 'pendere',
  'sumere', 'nettere', 'figgere', 'fliggere', 'vivere', 'teggere', 'stinguere', 'volgere', 'fondere', 'valere', 'ludere', 'vincere', 'fulgere']
// Faux composés (tifare n'est pas ti-fare)
const NOT_COMPOUND = new Set(['tifare', 'sfare'])
function splitRoot(base) {
  if (NOT_COMPOUND.has(base) || ISC.has(base)) return null
  for (const r of ROOTS) if (base !== r && base.endsWith(r)) return [base.slice(0, -r.length), r]
  return null
}

// ---------- présent ----------
const PRES_IRR = {
  essere: 'sono sei è siamo siete sono',
  avere: 'ho hai ha abbiamo avete hanno',
  valere: 'valgo vali vale valiamo valete valgono',
  andare: 'vado vai va andiamo andate vanno',
  fare: 'faccio fai fa facciamo fate fanno',
  dare: 'do dai dà diamo date danno',
  stare: 'sto stai sta stiamo state stanno',
  dire: 'dico dici dice diciamo dite dicono',
  venire: 'vengo vieni viene veniamo venite vengono',
  uscire: 'esco esci esce usciamo uscite escono',
  potere: 'posso puoi può possiamo potete possono',
  volere: 'voglio vuoi vuole vogliamo volete vogliono',
  dovere: 'devo devi deve dobbiamo dovete devono',
  sapere: 'so sai sa sappiamo sapete sanno',
  bere: 'bevo bevi beve beviamo bevete bevono',
  rimanere: 'rimango rimani rimane rimaniamo rimanete rimangono',
  tenere: 'tengo tieni tiene teniamo tenete tengono',
  scegliere: 'scelgo scegli sceglie scegliamo scegliete scelgono',
  togliere: 'tolgo togli toglie togliamo togliete tolgono',
  cogliere: 'colgo cogli coglie cogliamo cogliete colgono',
  salire: 'salgo sali sale saliamo salite salgono',
  morire: 'muoio muori muore moriamo morite muoiono',
  sedere: 'siedo siedi siede sediamo sedete siedono',
  porre: 'pongo poni pone poniamo ponete pongono',
  durre: 'duco duci duce duciamo ducete ducono',
  trarre: 'traggo trai trae traiamo traete traggono',
  piacere: 'piaccio piaci piace piacciamo piacete piacciono',
  tacere: 'taccio taci tace tacciamo tacete tacciono',
  spegnere: 'spengo spegni spegne spegniamo spegnete spengono',
  apparire: 'appaio appari appare appariamo apparite appaiono',
  udire: 'odo odi ode udiamo udite odono',
  cuocere: 'cuocio cuoci cuoce cuociamo cuocete cuociono',
  nuocere: 'nuoccio nuoci nuoce nuociamo nuocete nuocciono'
}

// Verbes en -ire qui prennent -isc- (capisco)
const ISC = new Set(('capire finire preferire pulire spedire costruire restituire sostituire suggerire colpire fornire ' +
  'garantire gestire impedire inserire interferire obbedire ubbidire proibire punire reagire sparire stabilire trasferire ' +
  'unire arrossire dimagrire ingrandire impazzire guarire chiarire definire distribuire contribuire istruire diminuire ' +
  'attribuire agire condire favorire approfondire arricchire impoverire inghiottire percepire tradire zittire scolpire ' +
  'sancire ribadire scaturire riferire conferire inferire starnutire svanire fallire esaurire ferire custodire digerire smentire abolire aderire fiorire nutrire').split(' '))

// -iare dont le i est accentué (invio, invii)
const STRESSED_I = new Set(['inviare', 'sciare', 'spiare', 'avviare', 'deviare'])

const END = {
  are: ['o', 'i', 'a', 'iamo', 'ate', 'ano'],
  ere: ['o', 'i', 'e', 'iamo', 'ete', 'ono'],
  ire: ['o', 'i', 'e', 'iamo', 'ite', 'ono']
}

// Jointure radical + terminaison avec l'orthographe italienne (cerchi, paghi, mangi, studi)
function join(stem, ending, g, base) {
  if (g === 'are' && /^[ie]/.test(ending)) {
    if (/[cg]$/.test(stem)) return stem + 'h' + ending
    if (stem.endsWith('i') && ending.startsWith('i') && !STRESSED_I.has(base)) return stem + ending.slice(1)
    if (/[cg]i$/.test(stem) && ending.startsWith('e')) return stem.slice(0, -1) + ending
  }
  return stem + ending
}

export function presente(infinitive) {
  if (SKIP.has(infinitive)) return null
  const [base, r] = refl(infinitive)
  if (PRES_IRR[base]) return withRefl(PRES_IRR[base].split(' '), r)
  const root = splitRoot(base)
  if (root && PRES_IRR[root[1]]) return withRefl(PRES_IRR[root[1]].split(' ').map(f => root[0] + f), r)
  const g = group(base)
  if (!g || g === 'rre') return null
  const stem = base.slice(0, -3)
  if (g === 'ire' && ISC.has(base)) {
    return withRefl(['isco', 'isci', 'isce', 'iamo', 'ite', 'iscono'].map(e => stem + e), r)
  }
  return withRefl(END[g].map(e => join(stem, e, g, base)), r)
}

// ---------- participe et auxiliaire ----------
const PART_IRR = {
  radere: 'raso', teggere: 'tetto', stinguere: 'stinto', ludere: 'luso', vincere: 'vinto', fulgere: 'fulso', volgere: 'volto', fondere: 'fuso', solvere: 'solto', tendere: 'teso', sumere: 'sunto', nettere: 'nesso', friggere: 'fritto', figgere: 'fisso', fliggere: 'flitto',
  essere: 'stato', stare: 'stato', fare: 'fatto', dire: 'detto', vedere: 'visto', prendere: 'preso', mettere: 'messo',
  scrivere: 'scritto', leggere: 'letto', aprire: 'aperto', chiudere: 'chiuso', rispondere: 'risposto', chiedere: 'chiesto',
  venire: 'venuto', rimanere: 'rimasto', scegliere: 'scelto', bere: 'bevuto', nascere: 'nato', morire: 'morto',
  perdere: 'perso', correre: 'corso', decidere: 'deciso', ridere: 'riso', vincere: 'vinto', offrire: 'offerto',
  soffrire: 'sofferto', scoprire: 'scoperto', coprire: 'coperto', spendere: 'speso', accendere: 'acceso', spegnere: 'spento',
  rompere: 'rotto', piangere: 'pianto', dipingere: 'dipinto', vivere: 'vissuto', succedere: 'successo', piacere: 'piaciuto',
  scendere: 'sceso', rendere: 'reso', porre: 'posto', durre: 'dotto', trarre: 'tratto', discutere: 'discusso',
  muovere: 'mosso', risolvere: 'risolto', togliere: 'tolto', cogliere: 'colto', giungere: 'giunto', nascondere: 'nascosto',
  esprimere: 'espresso', accorgere: 'accorto', apparire: 'apparso', uccidere: 'ucciso', dividere: 'diviso',
  difendere: 'difeso', attendere: 'atteso', sospendere: 'sospeso', cludere: 'cluso', distruggere: 'distrutto',
  conoscere: 'conosciuto', crescere: 'cresciuto', cuocere: 'cotto', correggere: 'corretto', stringere: 'stretto',
  fingere: 'finto', spingere: 'spinto', tingere: 'tinto', valere: 'valso', parere: 'parso', esistere: 'esistito',
  essere_: 'stato', tacere: 'taciuto', costruire: 'costruito', emergere: 'emerso', immergere: 'immerso',
  convincere: 'convinto', sorgere: 'sorto', mordere: 'morso', torcere: 'torto', redigere: 'redatto', ledere: 'leso'
}

export function participle(infinitive) {
  const [base] = refl(infinitive)
  if (PART_IRR[base]) return PART_IRR[base]
  const root = splitRoot(base)
  if (root && PART_IRR[root[1]]) return root[0] + PART_IRR[root[1]]
  const g = group(base)
  if (g === 'are') return base.slice(0, -3) + 'ato'
  if (g === 'ere') return base.slice(0, -3) + 'uto'
  if (g === 'ire') return base.slice(0, -3) + 'ito'
  return null
}

// Verbes conjugués avec « essere » (tous les pronominaux aussi)
const ESSERE = new Set(('andare venire arrivare partire uscire entrare tornare ritornare restare rimanere stare essere nascere ' +
  'morire diventare divenire cadere succedere sembrare piacere riuscire crescere costare durare accadere apparire bastare ' +
  'dimagrire ingrassare invecchiare scappare sparire fuggire svanire emergere sorgere esistere mancare dipendere ' +
  'capitare guarire impazzire evadere giungere salire scendere').split(' '))

export const auxiliary = infinitive => {
  const [base, r] = refl(infinitive)
  return r || ESSERE.has(base) || (splitRoot(base) && ESSERE.has(splitRoot(base)[1])) ? 'essere' : 'avere'
}

// ---------- imparfait ----------
const IMPF_STEM = { fare: 'face', dire: 'dice', bere: 'beve', porre: 'pone', durre: 'duce', trarre: 'trae' }
export function imperfetto(infinitive) {
  if (SKIP.has(infinitive)) return null
  const [base, r] = refl(infinitive)
  if (base === 'essere') return withRefl('ero eri era eravamo eravate erano'.split(' '), r)
  const root = splitRoot(base)
  let stem
  if (IMPF_STEM[base]) stem = IMPF_STEM[base]
  else if (root && IMPF_STEM[root[1]]) stem = root[0] + IMPF_STEM[root[1]]
  else if (group(base) && group(base) !== 'rre') stem = base.slice(0, -2)
  else return null
  return withRefl(['vo', 'vi', 'va', 'vamo', 'vate', 'vano'].map(e => stem + e), r)
}

// ---------- futur et conditionnel ----------
const FUT_STEM = {
  essere: 'sar', avere: 'avr', andare: 'andr', fare: 'far', dare: 'dar', stare: 'star', dire: 'dir', venire: 'verr',
  volere: 'vorr', potere: 'potr', dovere: 'dovr', sapere: 'sapr', vedere: 'vedr', vivere: 'vivr', bere: 'berr',
  rimanere: 'rimarr', tenere: 'terr', cadere: 'cadr', porre: 'porr', durre: 'durr', trarre: 'trarr', parere: 'parr',
  valere: 'varr', godere: 'godr'
}
function futStem(base) {
  if (FUT_STEM[base]) return FUT_STEM[base]
  const root = splitRoot(base)
  if (root && FUT_STEM[root[1]]) return root[0] + FUT_STEM[root[1]]
  const g = group(base)
  if (!g || g === 'rre') return null
  if (g === 'are') {
    let st = base.slice(0, -3)
    if (STRESSED_I.has(base)) st = st
    else if (/[cg]$/.test(st)) st += 'h'                  // cercherò, pagherò
    else if (/[cg]i$/.test(st)) st = st.slice(0, -1) // mangerò, comincerò
    return st + 'er'
  }
  return base.slice(0, -1)                            // prender, dormir
}
function fromFutStem(infinitive, endings) {
  if (SKIP.has(infinitive)) return null
  const [base, r] = refl(infinitive)
  const st = futStem(base)
  return st ? withRefl(endings.map(e => st + e), r) : null
}
export const futuro = inf => fromFutStem(inf, ['ò', 'ai', 'à', 'emo', 'ete', 'anno'])
export const condizionale = inf => fromFutStem(inf, ['ei', 'esti', 'ebbe', 'emmo', 'este', 'ebbero'])

// ---------- subjonctif présent ----------
const CONG_IRR = {
  essere: 'sia sia sia siamo siate siano',
  avere: 'abbia abbia abbia abbiamo abbiate abbiano',
  sapere: 'sappia sappia sappia sappiamo sappiate sappiano',
  dare: 'dia dia dia diamo diate diano',
  stare: 'stia stia stia stiamo stiate stiano',
  dovere: 'debba debba debba dobbiamo dobbiate debbano'
}
export function congiuntivo(infinitive) {
  if (SKIP.has(infinitive)) return null
  const [base, r] = refl(infinitive)
  if (CONG_IRR[base]) return withRefl(CONG_IRR[base].split(' '), r)
  const pres = presente(base)
  if (!pres) return null
  const io = pres[0]
  const isAre = base.endsWith('are') && !PRES_IRR[base]
  const st = io.slice(0, -1)
  const one = isAre ? join(st, 'i', 'are', base) : st + 'a'
  const many = isAre ? join(st, 'ino', 'are', base) : st + 'ano'
  const noi = pres[3]
  const voi = noi.slice(0, -2) + 'te'                 // veniamo → veniate
  return withRefl([one, one, one, noi, voi, many], r)
}

// ---------- impératif : [—, tu, Lei, noi, voi, Loro] ----------
const IMP_TU = { andare: 'vai', fare: 'fai', dare: 'dai', stare: 'stai', dire: "di'", essere: 'sii', avere: 'abbi', sapere: 'sappi' }
const IMP_VOI = { essere: 'siate', avere: 'abbiate', sapere: 'sappiate' }
export function imperativo(infinitive) {
  const [base, r] = refl(infinitive)
  // impératifs pronominaux (alzati) et verbes modaux (pas d'impératif) : exclus
  if (r || SKIP.has(infinitive) || ['potere', 'dovere', 'volere'].includes(base)) return null
  const pres = presente(base), cong = congiuntivo(base)
  if (!pres || !cong) return null
  const isAre = base.endsWith('are') && !PRES_IRR[base]
  const tu = IMP_TU[base] ?? (isAre ? pres[2] : pres[1])
  return [null, tu, cong[2], pres[3], IMP_VOI[base] ?? pres[4], cong[5]]
}

// ---------- passé simple ----------
const REM_IRR = {
  essere: 'fui fosti fu fummo foste furono',
  dare: 'diedi desti diede demmo deste diedero',
  stare: 'stetti stesti stette stemmo steste stettero',
  avere: 'ebbi avesti ebbe avemmo aveste ebbero',
  fare: 'feci facesti fece facemmo faceste fecero',
  dire: 'dissi dicesti disse dicemmo diceste dissero',
  bere: 'bevvi bevesti bevve bevemmo beveste bevvero',
  porre: 'posi ponesti pose ponemmo poneste posero',
  durre: 'dussi ducesti dusse ducemmo duceste dussero',
  trarre: 'trassi traesti trasse traemmo traeste trassero'
}
// Passés « forts » : radical irrégulier aux 1re et 3e personnes du singulier et à la 3e du pluriel
const REM_STRONG = {
  venire: 'venn', volere: 'voll', sapere: 'sepp', vedere: 'vid', prendere: 'pres', mettere: 'mis', scrivere: 'scriss',
  leggere: 'less', chiedere: 'chies', rispondere: 'rispos', decidere: 'decis', chiudere: 'chius', conoscere: 'conobb',
  nascere: 'nacqu', tenere: 'tenn', rimanere: 'rimas', scegliere: 'scels', vivere: 'viss', vincere: 'vins',
  correre: 'cors', perdere: 'pers', piacere: 'piacqu', cadere: 'cadd', rompere: 'rupp', muovere: 'moss',
  nascondere: 'nascos', ridere: 'ris', piangere: 'pians', accendere: 'aces', spegnere: 'spens', spendere: 'spes',
  scendere: 'sces', succedere: 'success', esprimere: 'espress', discutere: 'discuss', giungere: 'giuns',
  togliere: 'tols', cogliere: 'cols', crescere: 'crebb', dividere: 'divis', difendere: 'difes', cludere: 'clus',
  rendere: 'res', valere: 'vals', parere: 'parv', distruggere: 'distruss', correggere: 'corress', stringere: 'strins',
  convincere: 'convins', uccidere: 'uccis', tacere: 'tacqu', apparire: 'apparv', sedere: 'sedett'
}
REM_STRONG.accendere = 'acces'
Object.assign(REM_STRONG, { ludere: 'lus', fulgere: 'fuls', stinguere: 'stins', volgere: 'vols', fondere: 'fus', teggere: 'tess', solvere: 'sols', accorgere: 'accors', radere: 'ras', tendere: 'tes', sumere: 'suns', nettere: 'ness', friggere: 'friss', cuocere: 'coss', figgere: 'fiss', fliggere: 'fliss' })

export function passatoRemoto(infinitive) {
  if (SKIP.has(infinitive)) return null
  const [base, r] = refl(infinitive)
  const root = splitRoot(base)
  if (REM_IRR[base]) return withRefl(REM_IRR[base].split(' '), r)
  if (root && REM_IRR[root[1]]) return withRefl(REM_IRR[root[1]].split(' ').map(f => root[0] + f), r)
  const g = group(base)
  if (!g || g === 'rre') return null
  const stem = base.slice(0, -3)
  const weak = { are: ['ai', 'asti', 'ò', 'ammo', 'aste', 'arono'], ere: ['ei', 'esti', 'é', 'emmo', 'este', 'erono'], ire: ['ii', 'isti', 'ì', 'immo', 'iste', 'irono'] }[g]
  let strong = REM_STRONG[base]
  if (!strong && root && REM_STRONG[root[1]]) strong = root[0] + REM_STRONG[root[1]]
  const forms = weak.map((e, i) => {
    if (strong && (i === 0 || i === 2 || i === 5)) return strong + ['i', '', 'e', '', '', 'ero'][i]
    return join(stem, e, g, base)
  })
  return withRefl(forms, r)
}

// ---------- subjonctif imparfait ----------
export function congImperfetto(infinitive) {
  if (SKIP.has(infinitive)) return null
  const [base, r] = refl(infinitive)
  const SPECIAL = { essere: 'fo', dare: 'de', stare: 'ste' }
  let st = SPECIAL[base]
  if (!st) {
    const impf = imperfetto(base)
    if (!impf) return null
    st = impf[0].slice(0, -2)                         // parlavo → parla, facevo → face
  }
  return withRefl(['ssi', 'ssi', 'sse', 'ssimo', 'ste', 'ssero'].map(e => st + e), r)
}

// ---------- temps composés ----------
const AUX = {
  passatoProssimo: { avere: presente('avere'), essere: presente('essere') },
  trapassato: { avere: imperfetto('avere'), essere: imperfetto('essere') },
  futAnteriore: { avere: futuro('avere'), essere: futuro('essere') },
  condPassato: { avere: condizionale('avere'), essere: condizionale('essere') },
  congPassato: { avere: congiuntivo('avere'), essere: congiuntivo('essere') },
  congTrapassato: { avere: congImperfetto('avere'), essere: congImperfetto('essere') }
}

function composto(infinitive, tense) {
  if (SKIP.has(infinitive)) return null
  const [, r] = refl(infinitive)
  const p = participle(infinitive)
  if (!p) return null
  const aux = auxiliary(infinitive)
  // Avec « essere », le participe s'accorde (masculin ici) : sono andato, siamo andati
  const plural = p.slice(0, -1) + 'i'
  return AUX[tense][aux].map((a, i) =>
    (r ? `${RIFL[i]} ` : '') + `${a} ${aux === 'essere' && i >= 3 ? plural : p}`)
}

/** Formes d'un verbe à un temps donné (6 personnes ; l'impératif a null pour « io »). */
export function conjugate(infinitive, tense = 'presente') {
  switch (tense) {
    case 'imperfetto': return imperfetto(infinitive)
    case 'futuro': return futuro(infinitive)
    case 'condizionale': return condizionale(infinitive)
    case 'congiuntivo': return congiuntivo(infinitive)
    case 'imperativo': return imperativo(infinitive)
    case 'passatoRemoto': return passatoRemoto(infinitive)
    case 'congImperfetto': return congImperfetto(infinitive)
    default:
      if (AUX[tense]) return composto(infinitive, tense)
      return presente(infinitive)
  }
}
