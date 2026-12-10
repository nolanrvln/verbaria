# Journal du mode autonome (J2b2 puis J2c)

## État

- J2b2 : déjà fusionné dans `main` et poussé avant ce mode autonome (`d8f67be`), CI verte.
- J2c — familier provisoire : terminé sur `j2c-familier`, fusionné en avance rapide dans `main` et poussé.
- Plan suivi (écrit ici au lieu d'attendre l'accord) : données, règles, magasin, dessin, écrans, vérifications.

## Étapes faites

- 0. Prompt AUTO commité sur `main` (`612e89c`), journal créé.
- 1. Données v6 : `familiars` complété, `sessions`, `grants`, fixture `db-v6.json` (`ab7ee10`).
- 2. Règles pures `src/features/familiar/{species,light,evolution,chroma,sleep}.ts`, conseil 5 (`639dfec`).
- 3. `familiar/store.ts` (éveil, renommage, `loadFamiliar`, `finishSession` en une transaction) ; `lightOf` dans `SessionRun` (`a7f2806`).
- 4. `view/FamiliarFigure.svelte` + `view/provisional/` (lynx et chevêche découpés, < 200 lignes chacun) (`d7697c3`).
- 5. Écrans (première ouverture, astrolabe, réaction et « +N », bilan, scène d'évolution, onglet Familier) et Playwright `j2c.spec.ts` ; helper `first-opening.ts` dans les anciens specs (`49c83e7`).
- 6. `docs/test-telephone.md` (points 28 à 33), simulation avec lumière et stade (`02bdb64`) ; test de sommeil rendu déterministe, test « profil sans familier ».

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

- Aucun blocage. Points 28 à 33 de `docs/test-telephone.md`, dans la recette groupée après J2d (D17).

## Passation

1. État : J2b2 (`d8f67be`) et J2c sont dans `main` et poussés ; `npm run verify` et `npm run test:e2e` verts.
2. J2c : schéma v6 (`familiars`, `sessions`, `grants`), règles dans `src/features/familiar/`, dessin derrière `view/FamiliarFigure.svelte`.
3. Commits J2c : `ab7ee10`, `639dfec`, `a7f2806`, `d7697c3`, `49c83e7`, `02bdb64`, puis tests et ce journal.
4. Simulation : évolutions aux jours 56, 143, 204, 243 ; la lumière n'est jamais limitante (seuils inchangés).
5. Décisions ci-dessus, à reporter au § 8 du cadrage (D13/D14 appliqués, aucun seuil touché).
6. Dessin : simplifications listées ci-dessus ; dessin final en V2 (seul `view/provisional/` à remplacer).
7. À trancher par Nolan : seuils de lumière ; découpage de `src/db/migrations.ts` (> 200 lignes).
8. Branches `j2b-navigation`, `j2b2-identites`, `j2c-familier` gardées (pas de suppression en mode autonome).
9. Suite : rédiger le prompt J2d (carte Canvas, D7, D10) ; J2d n'est pas commencé.
10. Vault non modifié : à mettre à jour par `/perso:fin-de-session verbaria`.
