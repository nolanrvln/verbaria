# J2c — Le familier provisoire

Jalon **J2c : le familier provisoire**. À la fin, chaque langue a son familier : le lynx pour l'espagnol, la chevêche pour l'italien. Il s'éveille à la première ouverture, gagne de la lumière à chaque réponse, évolue en cinq stades, s'endort quand on l'oublie et réagit pendant la séance. Le dessin reste celui du prototype, derrière une interface stable : le dessin final (V2) la reprendra sans toucher au reste.

## Avant de commencer

1. Si `docs/cadrage.md` et `prompts/` ont des modifications non commitées, commite-les sur `main` (« Cadrage à jour et prompt J2c ») et pousse.
2. Vérifie que J2b2 (identités stables) est bouclé : `npm run verify` vert, CI verte, Pages à jour. Crée la branche `j2c-familier` depuis `main`.
3. Suis `CLAUDE.md`. Lis `docs/cadrage.md` (§ 6 : D4, D6, D11, D13, D14, D15) et `docs/rapport-de-reference.md` (§§ 4.2, 4.5, 4.9, 5.1, 5.2 et 6).
4. Lis dans le prototype (`../verbaria`, lecture seule) `src/lib/companions/` : `familiar.js`, `Lince.svelte`, `Civetta.svelte`. Reprends ses règles et son dessin, pas son code.
5. Relis le code réel :
   - `src/features/night/` (`FamiliarSlot`, `tips.ts`) et `src/features/familiar/FamiliarTab.svelte` ;
   - `src/features/stats/nights.ts` (`observedNights`, `streak`) et `sky.ts` (`isConstellationComplete`) ;
   - `src/features/placement/rules.ts` (`isPresumedKnown`) et `src/features/srs/mastery.ts` (`isWrittenUnaided`) ;
   - `src/features/session/` (`run.svelte.ts`, `Feedback`, `SessionSummary`) ;
   - `src/db/{types,migrations}.ts`.
6. Propose un plan en commits courts et **attends mon accord**.

## Règles

### Lumière (D13)

- **Par réponse**, selon le verdict :
  - juste : 10 ;
  - presque : 5 (accent oublié, article manquant, Répétition « presque », ou bonne réponse obtenue avec un indice) ;
  - faux : 1.
- **Multiplicateur selon l'exercice réellement présenté** (`presented ?? exercise`) : Reconnaître 1 ; Écrire 1,3 ; Phrase à trous 1,4 ; Dictée 1,6 ; Répétition 1,7 ; Conjugaison 1,5.
- **× 1,5 sur l'exercice préféré** du familier : Reconnaître pour le lynx, Dictée pour la chevêche.
- **+ 20 par séance terminée**, c'est-à-dire menée jusqu'au bilan.
- **La lumière n'est pas stockée** : une fonction pure la calcule à partir des réponses et des séances terminées.
  - Il faut une nouvelle table `sessions`, qui ne garde que les séances terminées : langue, type (normale, comètes, thème), début, fin, nombre de réponses, nombre de réponses justes.
  - Les séances faites avant J2c ne rapportent pas leurs 20 : c'est accepté.

### Évolution

- **Cinq stades**, du stade 0 au stade 4 :
  - lynx : Cachorro, Lince, Lince real, Lince astrónomo, Lince celeste ;
  - chevêche : Pulcino, Civetta, Civetta di Minerva, Civetta galileiana, Civetta delle stelle.
- **Passer au stade n (de 1 à 4) demande les deux conditions** :
  - une lumière d'au moins 8 000, 30 000, 70 000 ou 120 000 ;
  - au moins la moitié des mots du niveau précédent (A1 pour le stade 1, puis A2, B1, B2) « écrits sans aide » (D4) ou présumés connus (D11).
- **Le stade est stocké et ne recule jamais** (D13), même si des cartes perdent leur stabilité.
- **Une évolution au plus par fin de séance** : si deux stades sont atteints d'un coup, le second attend la séance suivante.
- **Fin de séance** : une courte scène d'évolution (3 s au plus, qu'on peut passer). Avec les animations réduites, c'est un simple fondu.
- **Conseil 5 de la Nuit**, « l'évolution est proche » : les deux conditions du stade suivant sont à 90 % ou plus. Branche-le à son rang dans `TIP_RULES`.

### Chroma (couleur et rareté)

- **Tiré à l'éveil** : 85 % normal, 13 % rare, 2 % très rare, avec un hasard injectable pour les tests.
  - lynx : Pardo, Nieve, Noche ;
  - chevêche : Bruna, Neve, Notte.
- **30 nuits d'observation d'affilée** (`streak`) : un familier normal devient rare, une seule fois.
- **Séance parfaite** (au moins 30 réponses, toutes justes et sans indice) : 5 % de chances de monter d'un cran.
- La pierre de chroma de la boutique arrivera en V2.
- **Récompenses à usage unique** (D14) : une nouvelle table `grants`, à clé unique (par exemple `es:chroma:serie-30`). Le chroma de la série l'utilise dès maintenant ; les jetons de la V2 s'en serviront aussi.

### Sommeil

- **Le familier dort** quand sa dernière nuit d'observation (`observedNights`) date de 2 nuits ou plus. Il ne dort jamais avant la première réponse.
- Il se réveille à la première réponse et ne perd rien.

## Données

Il faut une migration v6 (la v5 est celle de J2b2), avec sa fixture `db-v6.json`, la migration des fichiers d'export plus anciens et le test d'aller-retour export/import.

- **`familiars`** : nom, date d'éveil, chroma, stade et date d'évolution de chaque stade. L'espèce se déduit de la langue : elle n'est pas stockée.
- **Nouvelles tables** `sessions` et `grants`, ajoutées automatiquement à l'export.

## Dessin provisoire (D6)

- **Une interface stable**, dans `src/features/familiar/view/` : un composant `FamiliarFigure` avec des props typées :
  - espèce, stade, chroma ;
  - humeur : éveillé ou endormi ;
  - réaction : aucune, juste, presque, faux ou évolution ;
  - accessoire : toujours vide en V1 ;
  - taille, animations réduites.

  C'est le seul point de contact avec le dessin : le reste de l'appli ne connaît que lui.

- **L'implémentation provisoire**, dans `view/provisional/`, porte le dessin en code du prototype : lynx et chevêche, 5 stades, 3 chromas, sommeil. Découpe-la en fichiers de moins de 200 lignes. Le dessin final de la V2 ne remplacera que ce dossier.
- **N'invente aucun dessin.** Si le dessin du prototype ne tient pas proprement dans cette interface, simplifie-le et dis-moi ce que tu as laissé de côté.

## Écrans

- **Première ouverture d'une langue** (§ 4.9), dans cet ordre :
  - la présentation de l'atlas, en 2 ou 3 écrans courts, avec des textes propres à chaque édition ;
  - l'éveil du familier : tirage du chroma et proposition d'un nom, modifiable ;
  - le choix entre « Je débute » et le test de niveau.

  Une langue qui a déjà un profil mais pas encore de familier (mes essais actuels) voit seulement l'éveil, à la prochaine ouverture de la Nuit.

- **Nuit** : `FamiliarSlot` affiche le familier, endormi s'il dort, dans un astrolabe simple. L'astrolabe allume une étoile par constellation achevée (`isConstellationComplete`).
- **Séance** :
  - à chaque réponse, une petite réaction du familier et la lumière gagnée (« +13 ») ;
  - au bilan, la lumière de la séance, puis l'évolution et le chroma gagné s'il y en a.
- **Onglet Familier** : seulement « Compagnon » en V1. Trésor, Boutique et garde-robe viendront en V2. Il montre :
  - le familier en grand ;
  - son nom, avec un bouton pour le renommer ;
  - son chroma et sa rareté ;
  - sa lumière ;
  - ce qui manque pour le stade suivant : les deux conditions, en texte et dans une jauge en anneau ;
  - les 5 stades : ceux atteints, le suivant en silhouette, les autres voilés.
- **Textes** : tout passe par `src/texts/`, avec les surcharges d'édition (Toledo pour le lynx, Sidereus pour la chevêche).

## Vérifications

- **Tests unitaires** :
  - lumière : verdicts, multiplicateurs, exercice présenté, préféré, indice, séances terminées ;
  - évolution : les deux conditions, présumés connus, stade qui ne recule pas, une évolution par séance ;
  - chroma : tirage avec hasard fixé, série de 30 accordée une seule fois, séance parfaite ;
  - sommeil, conseil « évolution proche », migration v6.
- **Simulation** : ajoute la lumière et le stade, sur 365 jours, avec 6 mots nouveaux par jour, et donne-moi le jour de chaque évolution. Ne change aucun seuil sans mon accord : signale seulement une évolution qui te paraît trop rapide ou trop lente.
- **Playwright** :
  - la première ouverture : atlas, éveil, Je débute ;
  - une séance terminée qui affiche la lumière gagnée ;
  - une évolution, à partir d'une base préparée juste sous le seuil : la scène, puis le nouveau stade sur la Nuit et dans l'onglet Familier ;
  - le sommeil après 3 jours, avec une horloge simulée ;
  - le changement de nom ;
  - la scène réduite quand les animations réduites sont activées.
- **`docs/test-telephone.md`** : ajoute les vérifications J2c.

## Façon de travailler

1. Propose un plan court et attends mon accord.
2. Avance par petits commits, avec `npm run verify` vert à chaque fois.
3. Fusionne en avance rapide sur `main`, puis pousse.
4. À la fin, donne-moi :
   - les jours d'évolution de la simulation ;
   - ce que tu as simplifié dans le dessin ;
   - ce qui reste à vérifier sur téléphone ;
   - les décisions prises en route (pour le § 8 du cadrage).

## Hors J2c

Les jetons, la boutique, les accessoires et la garde-robe, le Trésor, l'éclipse et l'étoile filante (V2). La carte du ciel (J2d). Le dessin final (chantier 4, puis V2).
