# Journal du mode autonome (J2b2 puis J2c)

## État

- J2b2 : déjà fusionné dans `main` et poussé avant ce mode autonome (`d8f67be`), CI verte.
- Jalon en cours : **J2c — familier provisoire**, branche `j2c-familier`.

## Plan J2c (écrit ici au lieu d'attendre l'accord)

1. Données : migration v6 (`familiars` complété, tables `sessions` et `grants`), fixture `db-v6.json`, export.
2. Règles pures (`src/features/familiar/`) : lumière, évolution, chroma, sommeil ; conseil 5 « évolution proche ».
3. Magasin : éveil, renommage, fin de séance (séance gardée, une évolution au plus, chromas via `grants`) ; lumière par réponse dans `SessionRun`.
4. Dessin : `view/FamiliarFigure.svelte` (interface stable) et `view/provisional/` (dessin du prototype découpé).
5. Écrans : première ouverture (atlas, éveil, choix), Nuit (astrolabe), séance (réaction, +N, bilan, scène d'évolution), onglet Familier.
6. Playwright, `docs/test-telephone.md`, simulation 365 jours ; puis verify + e2e, fusion, push.

## Étapes faites

- 0. Prompt AUTO commité sur `main` (`612e89c`), journal créé.
- 1. Données v6 : `familiars` complété, `sessions`, `grants`, fixture `db-v6.json` (`ab7ee10`).
- 2. Règles pures `src/features/familiar/{species,light,evolution,chroma,sleep}.ts`, conseil 5 (`639dfec`).
- 3. `familiar/store.ts` (éveil, renommage, `loadFamiliar`, `finishSession` en une transaction) ; `lightOf` dans `SessionRun` (`a7f2806`).
- 4. `view/FamiliarFigure.svelte` + `view/provisional/` (lynx et chevêche découpés, < 200 lignes chacun) (`d7697c3`).
- 5. Écrans (première ouverture, astrolabe, réaction et « +N », bilan, scène d'évolution, onglet Familier) et Playwright `j2c.spec.ts` ; helper `first-opening.ts` dans les anciens specs. Suivante : étape 6 (téléphone, simulation, fin).

- 6. `docs/test-telephone.md` (points 28 à 33), simulation avec lumière et stade.

## Simulation 365 jours (es, 6 mots/jour, réussite 85 %)

- Évolutions : stade 1 jour 56, stade 2 jour 143, stade 3 jour 204, stade 4 jour 243.
- La maîtrise limite toujours ; la lumière franchit 8 000 vers le jour 12 et 120 000 vers le jour 50 (≈ 3 000 par jour à 200 réponses). Recommandation, sans rien changer : seuils de lumière trop faibles pour compter ; à revoir (× 5 à × 8) si la lumière doit peser.

## Dessin simplifié

- Pas de caresse au toucher (le prototype faisait jaillir des étincelles) : un SVG cliquable sans clavier échoue à `svelte-check`.
- Accessoires retirés (prop `accessory` toujours `null`) ; reflet du nez et double cercle des lunettes du lynx omis.
- Animations communes dans `provisional/motion.css` (préfixe `fam-`).

## Décisions

- Familier d'avant v6 (aucun n'était créé par l'appli) : éveillé à `createdAt`, normal, stade 0 — pas de hasard dans une migration.
- Lumière arrondie par réponse (comme le prototype) : le « +13 » affiché et le total sortent de `answerLight`.
- La lumière compte aussi les réponses sur des mots retirés depuis : l'effort fourni ne se reprend pas (comme le stade). Le sommeil, lui, suit `observedNights` (filtré, D15).
- Évolution proche : les deux conditions à 90 % ou plus, y compris quand elles sont déjà remplies (l'évolution arrivera à la fin de la prochaine séance).
- Série de 30 : la clé `grants` n'est écrite que si le chroma change (familier normal) ; un familier déjà rare n'en a pas besoin, et le chroma ne redescend jamais en V1.
- Une séance sans aucune réponse n'est pas gardée (rien à « terminer »).
- Bilan : la scène d'évolution passe d'abord, puis le bilan (lumière, évolution, chroma). `lowMotion` est calculé dans `App` et passé en prop (Nuit, séance, Familier).
- Chroma affiché « robe » ; base Uranographia neutre, noms d'espèce, de stades et de chromas dans Toledo et Sidereus.
- `src/db/migrations.ts` dépasse 200 lignes (≈ 205) : signalé, à découper plus tard (une version par fichier).

## Blocages et points téléphone
