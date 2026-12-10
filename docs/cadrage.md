# Verbaria — cadrage du projet final

> Point d'entrée de chaque discussion. Référence détaillée : `rapport-de-reference.md` (prototype, commit `7992c8e`).
> Mis à jour le 10 décembre 2026 : J0 à J2b sont livrés (dépôt `nolanrvln/verbaria`, `main` = `68371ed`) ; les essais sur téléphone sont regroupés en une recette à la fin de J2 (D17). D15 corrige R6 (identités stables), D16 met R3 en attente de l'usage réel. Prochains prompts : J2b2 (identités stables), puis J2c (familier).

## 1. Objectif

Reconstruire Verbaria proprement, dans un **nouveau dépôt**, à partir du prototype. On garde ce qui est fiable (contenu, conjugaison, règles chiffrées, voix), on corrige les 10 défauts relevés (rapport § 8) et on livre par versions.

- **Pour qui** : moi, puis quelques amis (installation depuis GitHub Pages, voir `partager.md`).
- **Sur quoi** : PWA. Android est la cible principale, l'ordinateur est pris en charge, l'iPhone est compatible sans garantie (D1).

**La V1 est réussie si :**
- je fais ma nuit d'observation chaque jour sur un vrai téléphone Android, hors ligne, pendant 30 jours ;
- je ne perds aucune donnée, même après une mise à jour de l'appli ;
- un export suivi d'un import redonne exactement le même état (test automatique).

## 2. Invariants (on ne les rediscute pas sans raison forte)

1. **La pédagogie d'abord** : FSRS (`ts-fsrs`), une carte = un mot × un exercice, des exercices progressifs, une notation fine.
2. **Hors ligne, sans compte, sans serveur** : tout le cœur marche sans réseau, et toutes les données restent sur l'appareil, avec un export et un import complets. **Seule exception admise** : la notation automatique de la voix peut demander internet. L'appli le dit, et passe en auto-évaluation sans réseau (D5).
3. **Une langue = un parcours séparé** : progression, familier, jetons, boutique et édition propres.
4. **La progression se voit dans le ciel**, pas dans des pourcentages.
5. **Fond sobre, richesse au premier plan** (familier, cartes, ornements).
6. **Mobile d'abord** : l'appli est pensée pour le téléphone. Jusqu'à la fin de J2, chaque jalon est testé par Playwright en émulation mobile ; les essais sur un vrai téléphone sont regroupés en une recette complète (D17).
7. **Les animations réduites sont respectées** (réglage de l'appli et réglage du système).

## 3. Ce qu'on reprend, ce qu'on refait

| On reprend tel quel | On refait |
|---|---|
| Les fichiers de mots ES et IT (format, ordre, identifiants) | Le code, en TypeScript, rangé par fonctionnalité |
| Les moteurs de conjugaison `es/conjugacion.js` et `it/coniugazione.js` | La base IndexedDB : tables dédiées, migrations versionnées, uniquement l'état de l'élève (R6) |
| `check-content.mjs` (complété, D10 et R4) et `simulate.mjs` | Les textes, centralisés par édition (D9) |
| Les règles chiffrées (rapport §§ 2 et 5), sauf la magnitude 1 (D4) et les comètes (D12) | Les gros écrans, découpés (carte, séance : un composant par exercice) |
| `tts.js` et `listen.js`, avec leurs tests | Une sauvegarde qui couvre 100 % des données, avec un test (R1) |
| Le principe du worker de traduction | Le dépôt GitHub et une préversion déployée dès le jour 1, avec `.gitattributes` |
| Le dessin en code des familiers, provisoirement (D6) | Le dessin final des familiers (D6) |

## 4. Périmètre

**Hors périmètre, quelle que soit la version** : comptes, synchronisation en ligne, serveur, publicité, paiement.

- **V1, le cœur solide** (rien à télécharger en plus de l'appli) :
  - le socle et la sauvegarde complète, avec rappels d'export (R1) ;
  - le contenu ES et IT ;
  - le moteur : FSRS, les 6 exercices **dont la Répétition** (D3), la notation, le test de niveau, les séances, les comètes ;
  - la navigation mobile ;
  - le familier (lumière, évolution, sommeil) avec le **dessin provisoire**, derrière une interface stable ;
  - une carte du ciel allégée, en Canvas (D7).
- **V2, les enrichissements** :
  - jetons, boutique et accessoires ;
  - Traduire et dire, et le Journal du soir, avec les modèles de traduction (D2, D8) ;
  - le ciel vivant, les styles, la recherche et les filtres ;
  - le **dessin final des familiers** (D6).
- **V3, les pistes** : une 3ᵉ langue, une reconnaissance vocale locale (D5), les planètes de grammaire, les nébuleuses, les expéditions, les légendes, le timelapse et le pelage étoilé.

## 5. Les chantiers (une discussion chacun)

Chaque chantier produit le document `chantiers/<n>-<nom>.md` dans le projet. Les chantiers 1, 2, 3 et 6 sont menés directement par les prompts de jalon (`prompts/`).

| # | Chantier | Ce qu'il couvre | À lire | Décisions à appliquer |
|---|---|---|---|---|
| 1 | **Socle technique et données** | Pile technique, structure du code, schéma de base et migrations, format d'export, stockage persistant, textes, CI et déploiement, tests, protocole de test sur téléphone | Rapport §§ 7, 8, 10 ; `partager.md` | D1, D2, D9, R1, R2, R6 |
| 2 | **Moteur pédagogique et contenu** | FSRS, cartes, déblocage, notation, magnitudes, test de niveau, séances, comètes, Répétition, conjugaison, reprise du contenu | §§ 2, 3 | D3, D4, D11, D12, D15, D16, R3, R4, R5 |
| 3 | **Navigation et écrans** | 4 onglets, en-tête, écrans poussés, retour Android, Séance, Nuit, Registre, Réglages, première ouverture, accessibilité | § 4 (sauf 4.4 et 4.7) | — |
| 4 | **Direction artistique et familiers** | Les éditions (polices, couleurs, cadres, vocabulaire), l'interface du composant familier, le brief d'illustration réduit | § 6 ; `compagnons.md` | D6 |
| 5 | **Carte du ciel** | Rendu Canvas, performances sur téléphone, gestes, niveaux de détail, fiches, figures ; en V2 le ciel vivant et les styles | § 4.4 ; § 9 (V3) | D7, D10, D11 (affichage des présumés connus) |
| 6 | **Jeu et économie** | Lumière, évolution, sommeil, chroma, séries ; en V2 les jetons, la boutique, les accessoires, l'éclipse et l'étoile filante ; nouvelle simulation de l'équilibre | § 5 ; `compagnons.md` | D4, D11, D13, D14 |
| 7 | **Parler et traduction** | Voix, micro et repli hors ligne ; en V2, les modèles de traduction, Traduire et dire, le Journal du soir | §§ 4.7 et 7 | D2, D5, D8 |

**Ordre conseillé** : 1 → 2 → 3 → 6 → 5 → 7.
- Le **chantier 4 démarre dès le début, en parallèle** : l'illustration demande un long délai. Le composant `FamiliarFigure` (J2c) est l'interface que le dessin final devra respecter.
- Pour le **chantier 7, un essai sur un vrai Android se fait tôt** (micro en ligne et hors ligne, chargement d'un modèle de traduction).

## 6. Décisions sur les points ouverts

| # | Décision | Pourquoi |
|---|---|---|
| D1 | **iPhone : compatible sans garantie.** Le cœur (séances, écriture, voix de synthèse, sauvegarde) doit marcher dans Safari, appli installée. Le micro et la traduction ne sont pas garantis. Un test sur iPhone avant de partager l'appli avec quelqu'un qui en a un. | Ça couvre les amis sans doubler les tests. |
| D2 | **Modèles de traduction : téléchargés depuis Hugging Face**, à la demande de l'élève, avec une révision figée (hash de commit), puis gardés en cache. Leur adresse est isolée dans la configuration, pour pouvoir passer à un miroir. | GitHub refuse les fichiers de plus de 100 Mo, et des modèles dans le dépôt alourdiraient chaque déploiement. |
| D3 | **Répétition en V1.** Elle réutilise `tts.js` et `listen.js`, et l'auto-évaluation la rend toujours disponible. La V2 « Parler » ne garde que ce qui dépend d'un modèle de traduction. | La frontière devient nette : V1 = rien à télécharger, V2 = traduction. |
| D4 | **Magnitude 1 : toutes les cartes du mot (hors conjugaison) ont une stabilité d'au moins 21 jours.** Un exercice qui n'existe pas pour un mot compte comme franchi. **« Retenu » a un seul sens partout** : stabilité FSRS d'au moins 4 jours. Il sert au déblocage, aux magnitudes 6 à 2 et aux « mots écrits sans aide » (évolution et paliers de maîtrise). | Ça supprime la contradiction entre dictée et Répétition, et ça ne dépend plus de l'ordre des exercices. La magnitude n'a pas d'effet sur l'économie, donc l'équilibre n'est pas touché. |
| D5 | **Micro.** Avec du réseau, la notation est automatique, et en local sur ordinateur quand le navigateur le permet (`processLocally`). Sans réseau, l'élève s'auto-évalue. L'appli prévient que l'audio passe par Google. Une reconnaissance locale (type Whisper dans le navigateur) reste une piste de V3. | Chrome fait la reconnaissance locale sur ordinateur, mais pas sur Android (mai 2026). |
| D6 | **Familiers.** Le concept « fait de ton vocabulaire » réduit la commande à 10 silhouettes (2 familiers × 5 stades), les yeux, les pinceaux d'oreilles et 6 accessoires, en SVG par calques. Le pelage étoilé, les chromas et l'animation sont faits en code. Méthode : explorer avec l'IA, puis faire dessiner ce lot réduit par un illustrateur, en V2. Les chromas deviennent la teinte des étoiles et des yeux, et leurs noms (Pardo, Nieve, Noche…) sont à revoir. **Le budget reste à fixer par moi.** En V1, le dessin en code du prototype sert de dessin provisoire, derrière le composant `FamiliarFigure` : le dessin final ne remplacera que son implémentation. | Une petite commande, précise et animable, plutôt que 30 illustrations complètes. |
| D7 | **Carte en Canvas 2D** pour les étoiles, les liens et les figures, avec une couche HTML par-dessus pour les libellés et les fiches, et une vue en liste des constellations comme alternative accessible. | En SVG, environ 1 500 étoiles avec halos et zoom au pincement saccadent sur un téléphone moyen. |
| D8 | **Italien : modèle direct `Helsinki-NLP/opus-tatoeba-fr-it`**, converti en ONNX quantifié, dans le même pipeline que l'espagnol. Le rapport disait à tort qu'il n'existait pas de modèle direct. Modèles écartés : ceux de Firefox (plus légers, mais ils passent par l'anglais, donc ils perdent le genre et le tu/vous) et l'API de traduction de Chrome (ordinateur seulement). | Le modèle est entraîné sur des phrases courtes, comme celles du journal. |
| D9 | **Interface en français uniquement.** Le catalogue de textes est organisé par édition (Uranographia, Toledo, Sidereus). | Plusieurs langues d'interface ne servent à personne aujourd'hui. |
| D10 | **Figures : une table thème → figure dans le contenu.** `check-content` vérifie qu'une figure n'apparaît jamais deux fois dans un même hémisphère, et signale les thèmes de moins de 5 mots, à fusionner. Si un hémisphère dépasse 25 thèmes, on dessine des figures en plus. | En moyenne, il y a environ 17 thèmes par niveau pour 25 figures. |
| D11 | **Mots sautés par le test de niveau : « présumés connus ».** Ce sont les mots placés avant le point de départ au moment du test, gardés dans une liste figée (D15). Ils ne sont jamais proposés comme nouveaux et ne créent aucune carte. Ils **comptent comme « écrits sans aide » pour l'évolution du familier**, mais ne rapportent pas de jetons de palier. Leur affichage dans le ciel sera décidé en J2d. Refaire le test ne supprime jamais de cartes. | Sinon, un élève placé en B1 resterait bloqué au stade 0 de son familier. |
| D12 | **Repli et comètes.** Sans voix, la Dictée est posée comme « Écrire », et la réponse enregistre l'exercice réellement présenté. **Une comète** est une carte ratée au moins 6 fois dont la stabilité reste sous 21 jours ; elle est « capturée » dès qu'elle atteint 21 jours. | La lumière se calcule sur ce que l'élève a vraiment fait. Et sans capture, le nombre de comètes ne ferait que grandir, et le conseil « comètes à capturer » ne disparaîtrait jamais. |
| D13 | **Lumière calculée, stade stocké.** La lumière n'est pas stockée : une fonction pure la calcule à partir des réponses et des séances terminées (nouvelle table `sessions`). Le stade du familier, lui, est stocké et **ne recule jamais**, même si des cartes perdent leur stabilité. **Une évolution au plus par fin de séance.** | Pas de compteur qui dérive : changer un multiplicateur recalcule tout de façon cohérente. Une évolution acquise reste acquise, et deux stades franchis d'un coup donnent deux moments distincts au lieu d'un seul. |
| D14 | **Récompenses à usage unique : une table `grants` à clé unique** (par exemple `es:chroma:serie-30`). Le chroma offert à 30 nuits d'affilée l'utilise dès J2c, et les jetons de la V2 s'en serviront. | Une seule façon de garantir qu'une récompense n'est jamais touchée deux fois, y compris après un import. |
| D15 | **Identités stables.** L'identité d'un mot reste `langue:mot`, mais elle est figée : pour corriger une orthographe, on ajoute `@forme-d'origine` à la ligne. Un fichier de verrou (`scripts/identifiants-verrou.json`) liste toutes les identités publiées, ne fait que grandir, et `check-content` bloque toute identité disparue sans `@` ni retrait déclaré. **Le placement garde la liste explicite des mots présumés connus**, au lieu d'un rang. | R6 promettait qu'on pouvait corriger ou réordonner le contenu sans risque, mais l'identité dépendait de l'orthographe et le placement d'une position : une faute corrigée effaçait la progression du mot. |
| D16 | **R3 ne change pas avant les 30 jours d'usage réel.** La simulation donne une charge de 13 à 33 % plus haute que le prototype, surtout parce que les cartes sont maintenant dues le bon jour, et un peu parce que le temps donne moins de « Facile ». Si la charge pèse vraiment au quotidien, on baisse d'abord la rétention visée (0,90 → 0,87) ou les mots nouveaux (6 → 5), sans fausser la notation. | La hausse vient surtout d'une correction : le prototype décalait les révisions d'un jour. Seul l'usage réel dira si la charge est trop lourde. |
| D17 | **Recette groupée sur téléphone.** Pas d'essai sur téléphone jalon par jalon : une seule recette complète après J2d, avec `docs/test-telephone.md` (chaque jalon y ajoute ses points), puis un jalon de corrections (J2e) avant les 30 jours d'usage réel. | Un retour complet vaut mieux que des retours partiels. En contrepartie, un défaut propre au téléphone (micro, voix, retour Android, stockage) sera découvert tard : le jalon de corrections est prévu d'avance pour l'absorber. |

**Dessin final des familiers hors de la V1** : confirmé.

## 7. Règles ajoutées

| # | Règle | Chantier |
|---|---|---|
| R1 | **Sauvegarde.** L'appli demande le stockage persistant au premier lancement et rappelle d'exporter tous les 7 jours d'usage (partage vers Drive, Fichiers ou mail). Le fichier d'export porte une version de schéma, et l'import le valide puis le migre. | 1 |
| R2 | **Mises à jour.** Jamais de rechargement pendant une séance. Les migrations de base passent avant l'affichage et sont testées depuis chaque version de schéma précédente. | 1 |
| R3 | **Temps de réponse.** Il peut faire passer une réponse de « Bien » à « Facile » (ou à « Difficile » si elle est lente), mais jamais une bonne réponse en échec. Son seuil est proportionnel à la longueur de la réponse et dépend du type d'exercice. Il ne compte pas pour la Répétition. | 2 |
| R4 | **Synonymes.** En « Écrire », un autre mot du contenu qui a la même traduction est accepté comme juste, avec « on attendait… » (*comenzar* au lieu d'*empezar*). En « Reconnaître », deux propositions n'ont jamais la même traduction. Les traductions homographes sont précisées dans le contenu (« neuf (9) »), et `check-content` échoue sur toute paire absente de `scripts/synonymes-admis.json`. | 2 |
| R5 | **Cartes créées au déblocage** de l'exercice, pas 6 × 1 587 cartes d'avance. | 2 |
| R6 | **Le contenu n'entre pas dans IndexedDB.** Il est livré avec l'appli, et la base ne garde que l'état de l'élève, référencé par l'identité figée du mot (D15). Corriger une orthographe (avec `@`) ou réordonner les fichiers ne demande donc aucune migration. | 1 |

## 8. Journal des décisions

| Date | Décision | Source |
|---|---|---|
| 2026-12-01 | Nouveau dépôt ; le prototype reste une référence en lecture seule. | Cadrage |
| 2026-12-01 | Une discussion par chantier ; ce document est le point d'entrée. | Cadrage |
| 2026-12-01 | Le dessin final des familiers passe en V2, derrière une interface stable. | Cadrage |
| 2026-12-01 | D1 à D10 et R1 à R5 adoptés. | Revue externe |
| 2026-12-01 | R6 adopté ; prompt de J0 rédigé (`prompts/J0-socle.md`). | Préparation de J0 |
| 2026-12-03 | J0 et J1 livrés sur `main`. Relecture du code : règles D4, R3, R4 et R5 en place, fichiers sous 200 lignes. | Relecture du dépôt |
| 2026-12-03 | D11 (présumés connus) et D12 (repli de la Dictée, capture des comètes) adoptés ; prompt J2a rédigé. | Préparation de J2a |
| 2026-12-03 | J2a livré (`7bfd89a`). Fusion en avance rapide sans pull request ; prompts versionnés dans le dépôt (`prompts/`). | J2a |
| 2026-12-03 | J2b : 4ᵉ onglet « Registre » ; édition affichée sans choix ; jetons absents de l'en-tête ; définitions uniques de la « nuit d'observation » et de la « constellation achevée » ; `Placement.source` ; voix et vitesse dans l'export (schéma v4) ; homographes précisés dans le contenu. | Relecture du prompt J2b |
| 2026-12-04 | J2b livré (`d674102`). D13 (lumière calculée, stade stocké, une évolution par séance) et D14 (table `grants`) adoptés ; prompt J2c rédigé. | Préparation de J2c |
| 2026-12-10 | `npm run verify` tourne avant chaque commit (hook Git) et en fin de tour de Claude Code (hook Stop) ; le `_contexte.md` du vault est chargé à l'ouverture de chaque session. | Optimisation de Claude Code |
| 2026-12-10 | D15 (identités stables, corrige R6) et D16 (R3 en attente de l'usage réel) adoptés ; prompt J2b2 rédigé, à lancer avant J2c. | Reprise du projet |
| 2026-12-10 | D17 : essais sur téléphone regroupés en une recette après J2d, suivie d'un jalon de corrections (J2e). | Choix de Nolan |

## 9. Règles de travail

- **En début de discussion**, lire ce cadrage, le document du chantier s'il existe et seulement les sections utiles du rapport.
- **En fin de discussion** :
  - mettre à jour `chantiers/<n>-<nom>.md` (décisions, spécification, reste à faire) ;
  - reporter les décisions au § 8 ;
  - écrire une note de passation de 10 lignes.
- **Un sujet d'un autre chantier qui surgit** : le noter ici plutôt que de le traiter dans la mauvaise discussion.
- **Code** : implémentation dans Claude Code, avec un prompt par jalon, versionné dans le dépôt (`prompts/`) et copié dans le projet. Avant chaque prompt, relire le dépôt pour s'appuyer sur le code réel. Le dépôt contient une copie de ce cadrage et du rapport dans `docs/`, et son `CLAUDE.md` reprend les règles de code.
- **Branches** : une branche par jalon, fusionnée en avance rapide sur `main` (pas de pull request) ; la CI et Pages partent de `main`.
- **Validation** : chaque jalon est validé par Playwright en émulation mobile et ajoute ses points à `docs/test-telephone.md` ; la recette sur un vrai téléphone Android a lieu après J2d (D17). `npm run verify` tourne tout seul avant chaque commit et en fin de tour de Claude Code.
- **Mémoire** : le `_contexte.md` du projet dans le vault Obsidian garde l'état et la suite en moins de 50 lignes, et renvoie à ce cadrage pour les décisions au lieu de les recopier.

## 10. Jalons

| Jalon | Contenu | Preuve |
|---|---|---|
| J0 | Socle | Une appli vide, installable depuis GitHub Pages et utilisable hors ligne. La CI est verte, l'aller-retour export/import est testé et le stockage persistant est demandé. **Livré.** |
| J1 | Première séance | Une séance ES complète (Reconnaître, Écrire) sur téléphone, avec FSRS branché. **Livré.** |
| J2 | V1 | Les 6 exercices, tous les écrans de la V1, le familier provisoire et la carte en Canvas. Découpé en J2a à J2d : **J2a et J2b livrés**, J2b2 et J2c prêts, J2d à écrire. |
| J2e | Recette et corrections | Recette complète sur un vrai téléphone Android avec `docs/test-telephone.md`, puis un jalon de corrections tiré de ce retour (D17). Ensuite seulement, début des 30 jours d'usage réel. |
| J3 | V2 | L'économie, Traduire et dire, le Journal du soir, le ciel vivant et le dessin final. |

**Pour lancer une discussion de chantier** :
> Chantier N — <nom>. Lis `pilotage/cadrage.md`, puis les sections indiquées au § 5. Applique les décisions listées. À la fin, écris `chantiers/N-<nom>.md`.
