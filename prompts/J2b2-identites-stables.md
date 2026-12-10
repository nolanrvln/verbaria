# J2b2 — Identités stables

Jalon **J2b2 : des identités qui ne bougent plus**. Aujourd'hui, l'identifiant d'un mot est `langue:mot` calculé à partir de son orthographe (`parse.js`), et le point de départ du test de niveau est un rang (`Placement.startRank`). Corriger l'orthographe d'un mot efface donc sa progression, et réordonner les fichiers change la liste des mots présumés connus. R6 promettait le contraire : ce jalon le rend vrai (D15). Il passe avant J2c, qui ajoute encore des données rattachées aux mots.

## Avant de commencer

1. Si `docs/cadrage.md` ou `prompts/` ont des modifications non commitées, commite-les sur `main` (« Cadrage : D15, D16 ; prompt J2b2 ») et pousse.
2. Crée la branche `j2b2-identites` depuis `main`.
3. Lis `docs/cadrage.md` (§ 6 : D11, D15 ; § 7 : R6) et relis le code réel :
   - `src/content/parse.js`, `load.ts`, `types.ts` et `README.md` ;
   - `scripts/check-content.mjs` ;
   - `src/features/placement/rules.ts` (`startRankOf`, `isPresumedKnown`, résultat du test) et `PlacementScreen.svelte` ;
   - les appels à `startRankOf` (`session/store.ts`, `night/load.ts`, `stats/load.ts`, `stats/sky.ts`, `stats/register.ts`) ;
   - `src/db/{types,migrations}.ts`, `src/features/backup/` et `src/app/boot.ts`.
4. Propose un plan en commits courts et **attends mon accord**.

## 1. L'identité d'un mot

- **Par défaut, rien ne change** : l'identité reste `langue:mot`, telle qu'elle est calculée aujourd'hui. Aucune donnée existante n'est touchée.
- **Corriger une orthographe** : on ajoute à la ligne un dernier champ `@ancienne-forme`, qui garde l'identité d'origine.
  - Exemple : `el/la estudiante|l'étudiant(e)|n|…|…|@el estudiante` garde l'identité `es:el estudiante`.
  - Quand une ligne n'a pas d'exemple, les champs vides restent : `mot|traduction|type|||@ancienne-forme`.
  - Une identité ne change jamais, même après plusieurs corrections : on garde toujours la forme d'origine après `@`.
- **Un fichier de verrou**, `scripts/identifiants-verrou.json`, liste toutes les identités publiées, par langue. Il ne fait que grandir.
  - Crée-le à partir du contenu actuel.
  - `npm run ids:lock` y ajoute les identités nouvelles, sans jamais en retirer.
  - Une section `retired` accueille les mots supprimés exprès, avec une raison courte.
- **`check-content` échoue** :
  - si une identité du verrou a disparu sans être dans `retired`, avec un message qui dit quoi faire : « es:el estudiante a disparu. Si tu as corrigé l'orthographe, ajoute `@el estudiante` à la ligne ; si tu as supprimé le mot, déclare-le dans `retired` » ;
  - si une identité nouvelle n'est pas encore dans le verrou (« lance `npm run ids:lock` ») ;
  - si deux lignes ont la même identité.
- **Mots retirés** : leurs cartes et leurs réponses restent dans la base et dans l'export, mais l'appli les ignore (ni séance, ni statistiques, ni ciel). Plus généralement, une carte dont le mot n'existe pas dans le contenu ne fait jamais planter un écran.

## 2. Le placement sans rang

- **Le résultat du test de niveau garde la liste explicite des mots présumés connus** (`Placement.presumedKnown: WordId[]`), calculée au moment du test : les mots avant le point de départ et sans carte. Il garde aussi l'identité du mot de départ, pour l'affichage (« tu commences à … »). « Je débute » donne une liste vide.
- **`isPresumedKnown`** devient : le mot est dans cette liste et n'a aucune carte. `startRankOf` disparaît, avec tous ses appels.
- **Les mots nouveaux** sont pris dans l'ordre du contenu, en sautant ceux qui ont une carte et ceux qui sont présumés connus. Un mot ajouté plus tard avant l'ancien point de départ sera donc proposé comme nouveau : c'est voulu, car il n'a jamais été testé.
- **Refaire le test** remplace la liste et ne supprime jamais de cartes (D11).
- **Migration v5**, avec sa fixture `tests/fixtures/db-v5.json` :
  - le schéma ajoute `presumedKnown` et `startWordId` ;
  - la conversion des profils existants demande le contenu : fais-la au démarrage, après l'ouverture de la base, pour chaque profil qui a encore un `startRank`. Elle charge le contenu de la langue, calcule la liste avec l'ordre actuel (qui n'a pas changé depuis le test), l'enregistre et remet `startRank` à null. Elle est idempotente et testée ;
  - un fichier d'export plus ancien passe par la même conversion après l'import ;
  - aller-retour export/import testé.

## 3. Documentation et règles

- `src/content/README.md` : réécris la section sur l'identifiant (identité, `@`, verrou, `retired`, `npm run ids:lock`).
- `CLAUDE.md`, ajoute : « Ne jamais changer l'orthographe d'un mot sans `@forme-d'origine` ; ne jamais retirer d'identité du verrou. `check-content` bloque les deux. »
- Les prompts qui suivent (J2c) appellent la prochaine migration « v6 » : ne les modifie pas, c'est déjà prévu.

## Vérifications

- **Tests unitaires** :
  - `parse.js` : `@` garde l'identité ; deux lignes avec la même identité sont refusées ;
  - `check-content` : identité disparue, identité nouvelle hors verrou, `retired`, verrou qui ne fait que grandir ;
  - placement : réordonner les lignes du contenu ne change pas la liste des présumés connus ; conversion exacte depuis `startRank` ; refaire le test ne supprime aucune carte ;
  - une carte dont le mot est retiré ne casse ni la Nuit, ni le Registre, ni une séance ;
  - migration v5 depuis chaque version précédente, et import d'un export v4.
- **Simulation** : relance-la sans rien changer d'autre. Ses chiffres doivent être identiques à ceux d'avant ce jalon ; sinon, explique pourquoi.
- **Playwright** : test de niveau jusqu'à un départ en A2, puis rechargement : le même mot de départ s'affiche, et la séance propose les mêmes mots nouveaux.
- **`docs/test-telephone.md`** : un point « après la mise à jour, la progression et le point de départ sont intacts ».

## Façon de travailler

1. Propose un plan court et attends mon accord.
2. Avance par petits commits ; `verify` tourne déjà avant chaque commit et en fin de tour.
3. Fusionne en avance rapide sur `main`, puis pousse.
4. À la fin, donne-moi :
   - la taille du verrou (nombre d'identités par langue) ;
   - la comparaison de la simulation avant et après ;
   - les décisions prises en route (pour le § 8 du cadrage).

## Hors J2b2

Le familier (J2c), la carte (J2d), toute correction du contenu lui-même : ce jalon pose seulement le mécanisme.
