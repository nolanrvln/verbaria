# Verbaria — cadrage du projet final

> Point d'entrée de chaque discussion. Référence détaillée : `rapport-de-reference.md` (prototype, commit `7992c8e`).
> Mis à jour le 1er décembre 2026 : les 10 points ouverts sont tranchés (§ 6), des règles sont ajoutées (§ 7), et le prompt Claude Code de J0 est dans `prompts/J0-socle.md`.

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
6. **Mobile d'abord** : chaque étape est testée sur un vrai téléphone.
7. **Les animations réduites sont respectées** (réglage de l'appli et réglage du système).

## 3. Ce qu'on reprend, ce qu'on refait

| On reprend tel quel | On refait |
|---|---|
| Les fichiers de mots ES et IT (format, ordre, identifiants) | Le code, en TypeScript, rangé par fonctionnalité |
| Les moteurs de conjugaison `es/conjugacion.js` et `it/coniugazione.js` | La base IndexedDB : tables dédiées, migrations versionnées, uniquement l'état de l'élève (R6) |
| `check-content.mjs` (complété, D10 et R4) et `simulate.mjs` | Les textes, centralisés par édition (D9) |
| Les règles chiffrées (rapport §§ 2 et 5), sauf la magnitude 1 (D4) | Les gros écrans, découpés (carte, séance : un composant par exercice) |
| `tts.js` et `listen.js`, avec leurs tests | Une sauvegarde qui couvre 100 % des données, avec un test (R1) |
| Le principe du worker de traduction | Le dépôt GitHub et une préversion déployée dès le jour 1, avec `.gitattributes` |
| | Le dessin des familiers (D6) |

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

Chaque chantier produit le document `chantiers/<n>-<nom>.md` dans le projet.

| # | Chantier | Ce qu'il couvre | À lire | Décisions à appliquer |
|---|---|---|---|---|
| 1 | **Socle technique et données** | Pile technique, structure du code, schéma de base et migrations, format d'export, stockage persistant, textes, CI et déploiement, tests, protocole de test sur téléphone | Rapport §§ 7, 8, 10 ; `partager.md` | D1, D2, D9, R1, R2, R6 |
| 2 | **Moteur pédagogique et contenu** | FSRS, cartes, déblocage, notation, magnitudes, test de niveau, séances, comètes, Répétition, conjugaison, reprise du contenu | §§ 2, 3 | D3, D4, R3, R4, R5 |
| 3 | **Navigation et écrans** | 4 onglets, en-tête, écrans poussés, retour Android, Séance, Nuit, Registre, Réglages, première ouverture, accessibilité | § 4 (sauf 4.4 et 4.7) | — |
| 4 | **Direction artistique et familiers** | Les éditions (polices, couleurs, cadres, vocabulaire), l'interface du composant familier, le brief d'illustration réduit | § 6 ; `compagnons.md` | D6 |
| 5 | **Carte du ciel** | Rendu Canvas, performances sur téléphone, gestes, niveaux de détail, fiches, figures ; en V2 le ciel vivant et les styles | § 4.4 ; § 9 (V3) | D7, D10 |
| 6 | **Jeu et économie** | Lumière, évolution, sommeil, chroma, séries ; en V2 les jetons, la boutique, les accessoires, l'éclipse et l'étoile filante ; nouvelle simulation de l'équilibre | § 5 ; `compagnons.md` | D4 (sens de « retenu ») |
| 7 | **Parler et traduction** | Voix, micro et repli hors ligne ; en V2, les modèles de traduction, Traduire et dire, le Journal du soir | §§ 4.7 et 7 | D2, D5, D8 |

**Ordre conseillé** : 1 → 2 → 3 → 5 → 6 → 7.
- Le **chantier 4 démarre dès le début, en parallèle** : l'illustration demande un long délai.
- Pour le **chantier 7, un essai sur un vrai Android se fait tôt** (micro en ligne et hors ligne, chargement d'un modèle de traduction).

## 6. Décisions sur les points ouverts

| # | Décision | Pourquoi |
|---|---|---|
| D1 | **iPhone : compatible sans garantie.** Le cœur (séances, écriture, voix de synthèse, sauvegarde) doit marcher dans Safari, appli installée. Le micro et la traduction ne sont pas garantis. Un test sur iPhone avant de partager l'appli avec quelqu'un qui en a un. | Ça couvre les amis sans doubler les tests. |
| D2 | **Modèles de traduction : téléchargés depuis Hugging Face**, à la demande de l'élève, avec une révision figée (hash de commit), puis gardés en cache. Leur adresse est isolée dans la configuration, pour pouvoir passer à un miroir. | GitHub refuse les fichiers de plus de 100 Mo, et des modèles dans le dépôt alourdiraient chaque déploiement. |
| D3 | **Répétition en V1.** Elle réutilise `tts.js` et `listen.js`, et l'auto-évaluation la rend toujours disponible. La V2 « Parler » ne garde que ce qui dépend d'un modèle de traduction. | La frontière devient nette : V1 = rien à télécharger, V2 = traduction. |
| D4 | **Magnitude 1 : toutes les cartes du mot (hors conjugaison) ont une stabilité d'au moins 21 jours.** Un exercice qui n'existe pas pour un mot compte comme franchi. **« Retenu » a un seul sens partout** : stabilité FSRS d'au moins 4 jours. Il sert au déblocage, aux magnitudes 6 à 2 et aux « mots écrits sans aide » (évolution et paliers de maîtrise). | Ça supprime la contradiction entre dictée et Répétition, et ça ne dépend plus de l'ordre des exercices. La magnitude n'a pas d'effet sur l'économie, donc l'équilibre n'est pas touché. |
| D5 | **Micro.** Avec du réseau, la notation est automatique, et en local sur ordinateur quand le navigateur le permet (`processLocally`). Sans réseau, l'élève s'auto-évalue. L'appli prévient que l'audio passe par Google. Une reconnaissance locale (type Whisper dans le navigateur) reste une piste de V3. | Chrome fait la reconnaissance locale sur ordinateur, mais pas sur Android (mai 2026). |
| D6 | **Familiers.** Le concept « fait de ton vocabulaire » réduit la commande à 10 silhouettes (2 familiers × 5 stades), les yeux, les pinceaux d'oreilles et 6 accessoires, en SVG par calques. Le pelage étoilé, les chromas et l'animation sont faits en code. Méthode : explorer avec l'IA, puis faire dessiner ce lot réduit par un illustrateur, en V2. Les chromas deviennent la teinte des étoiles et des yeux, et leurs noms (Pardo, Nieve, Noche…) sont à revoir. **Le budget reste à fixer par moi.** | Une petite commande, précise et animable, plutôt que 30 illustrations complètes. |
| D7 | **Carte en Canvas 2D** pour les étoiles, les liens et les figures, avec une couche HTML par-dessus pour les libellés et les fiches, et une vue en liste des constellations comme alternative accessible. | En SVG, environ 1 500 étoiles avec halos et zoom au pincement saccadent sur un téléphone moyen. |
| D8 | **Italien : modèle direct `Helsinki-NLP/opus-tatoeba-fr-it`**, converti en ONNX quantifié, dans le même pipeline que l'espagnol. Le rapport disait à tort qu'il n'existait pas de modèle direct. Modèles écartés : ceux de Firefox (plus légers, mais ils passent par l'anglais, donc ils perdent le genre et le tu/vous) et l'API de traduction de Chrome (ordinateur seulement). | Le modèle est entraîné sur des phrases courtes, comme celles du journal. |
| D9 | **Interface en français uniquement.** Le catalogue de textes est organisé par édition (Uranographia, Toledo, Sidereus). | Plusieurs langues d'interface ne servent à personne aujourd'hui. |
| D10 | **Figures : une table thème → figure dans le contenu.** `check-content` vérifie qu'une figure n'apparaît jamais deux fois dans un même hémisphère, et signale les thèmes de moins de 5 mots, à fusionner. Si un hémisphère dépasse 25 thèmes, on dessine des figures en plus. | En moyenne, il y a environ 17 thèmes par niveau pour 25 figures. |
| D11 | **Mots sautés par le test de niveau : « présumés connus ».** Le point de départ est un rang dans l'ordre d'apprentissage (premier mot de la tranche ratée). Un mot placé avant lui et sans carte n'est jamais proposé comme nouveau et ne crée aucune carte (`isPresumedKnown`). Refaire le test ne supprime aucune carte. | On ne réapprend pas ce qu'on sait, et le familier et le ciel peuvent compter ces mots à part. |
| D12 | **Dictée sans voix et comètes.** Sans voix pour la langue, la Dictée est posée comme « Écrire », et la réponse garde l'exercice réellement présenté. Une carte est une **comète** quand elle a été ratée au moins 6 fois et que sa stabilité reste sous 21 jours ; elle est **capturée** dès qu'elle atteint 21 jours. La séance de comètes ne travaille que ces cartes, dues ou non. | Une comète doit pouvoir être rattrapée, sinon le marquage ne sert à rien. |

**Dessin final des familiers hors de la V1** : confirmé.

## 7. Règles ajoutées

| # | Règle | Chantier |
|---|---|---|
| R1 | **Sauvegarde.** L'appli demande le stockage persistant au premier lancement et rappelle d'exporter tous les 7 jours d'usage (partage vers Drive, Fichiers ou mail). Le fichier d'export porte une version de schéma, et l'import le valide puis le migre. | 1 |
| R2 | **Mises à jour.** Jamais de rechargement pendant une séance. Les migrations de base passent avant l'affichage et sont testées depuis chaque version de schéma précédente. | 1 |
| R3 | **Temps de réponse.** Il peut faire passer une réponse de « Bien » à « Facile », mais jamais une bonne réponse en échec. Son seuil est proportionnel à la longueur de la réponse et dépend du type d'exercice. À vérifier dans le prototype. | 2 |
| R4 | **Synonymes.** En « Écrire », un autre mot du contenu qui a la même traduction est accepté comme juste, avec « on attendait… » (*comenzar* au lieu d'*empezar*). En « Reconnaître », deux propositions n'ont jamais la même traduction. `check-content` liste ces paires. | 2 |
| R5 | **Cartes créées au déblocage** de l'exercice, pas 6 × 1 587 cartes d'avance. | 2 |
| R6 | **Le contenu n'entre pas dans IndexedDB.** Il est livré avec l'appli, et la base ne garde que l'état de l'élève, référencé par `langue:mot`. Corriger un mot ou réordonner les fichiers ne demande donc aucune migration. | 1 |

## 8. Journal des décisions

| Date | Décision | Source |
|---|---|---|
| 2026-12-01 | Nouveau dépôt ; le prototype reste une référence en lecture seule. | Cadrage |
| 2026-12-01 | Une discussion par chantier ; ce document est le point d'entrée. | Cadrage |
| 2026-12-01 | Le dessin final des familiers passe en V2, derrière une interface stable. | Cadrage |
| 2026-12-01 | D1 à D10 et R1 à R5 adoptés. | Revue externe |
| 2026-12-01 | R6 adopté ; prompt de J0 rédigé (`prompts/J0-socle.md`). | Préparation de J0 |
| 2026-12-03 | D11 et D12 adoptés (présumés connus, Dictée sans voix, comètes). | Prompt J2a |

## 9. Règles de travail

- **En début de discussion**, lire ce cadrage, le document du chantier s'il existe et seulement les sections utiles du rapport.
- **En fin de discussion** :
  - mettre à jour `chantiers/<n>-<nom>.md` (décisions, spécification, reste à faire) ;
  - reporter les décisions au § 8 ;
  - écrire une note de passation de 10 lignes.
- **Un sujet d'un autre chantier qui surgit** : le noter ici plutôt que de le traiter dans la mauvaise discussion.
- **Code** : implémentation dans Claude Code, avec un prompt par jalon rangé dans `prompts/`. Le dépôt contient une copie de ce cadrage dans `docs/cadrage.md`, et son `CLAUDE.md` reprend les règles de code.
- **Branches** : une branche par chantier, et une préversion déployée à chaque fusion.
- **Validation** : chaque jalon est validé sur un vrai téléphone Android.

## 10. Jalons

| Jalon | Contenu | Preuve |
|---|---|---|
| J0 | Socle | Une appli vide, installable depuis GitHub Pages et utilisable hors ligne. La CI est verte, l'aller-retour export/import est testé et le stockage persistant est demandé. |
| J1 | Première séance | Une séance ES complète (Reconnaître, Écrire) sur téléphone, avec FSRS branché. |
| J2 | V1 | Les 6 exercices, tous les écrans de la V1, le familier provisoire et la carte en Canvas. Début des 30 jours d'usage réel. |
| J3 | V2 | L'économie, Traduire et dire, le Journal du soir, le ciel vivant et le dessin final. |

**Pour lancer une discussion de chantier** :
> Chantier N — <nom>. Lis `pilotage/cadrage.md`, puis les sections indiquées au § 5. Applique les décisions listées. À la fin, écris `chantiers/N-<nom>.md`.
