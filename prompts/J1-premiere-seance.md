Jalon **J1 : la première séance**. L'objectif : sur un vrai téléphone, faire une séance d'espagnol complète (introduction des mots nouveaux, Reconnaître, Écrire) avec FSRS branché, puis retrouver ses révisions le lendemain.

## Avant de commencer

- **Vérifie que J0 est bouclé** : `npm run verify` vert, CI verte, appli en ligne sur GitHub Pages. Si quelque chose manque, dis-le-moi et arrête-toi.
- **Suis `CLAUDE.md`.** Relis `docs/cadrage.md` (§ 6 : D3, D4 ; § 7 : R3, R4, R5) et `docs/rapport-de-reference.md` (§§ 2 et 3).
- **Lis le prototype avant d'écrire ton code** : la répétition espacée (`src/lib/srs/`), la notation et la séance. Le prototype est dans `../verbaria`, en lecture seule. **Reprends ses règles, pas son code** : réécris en TypeScript, en petits fichiers.

## Règles à appliquer

- **Répétition espacée**
  - `ts-fsrs`, avec une rétention visée de 90 %.
  - Une carte = un mot × un exercice. La carte n'est créée qu'au déblocage de son exercice (R5).
- **Journée d'observation** : elle commence à 4 h, heure locale, y compris les jours de changement d'heure.
- **Composition de la séance**
  - D'abord les révisions dues, les plus en retard en premier, 150 au plus (réglable de 20 à 200).
  - Ensuite les mots nouveaux du jour : 6 par défaut (réglable de 0 à 20), dans l'ordre des fichiers, qui suit la fréquence.
- **Déblocage** : « retenu » veut dire stabilité FSRS d'au moins 4 jours (D4). Écrire s'ouvre quand Reconnaître est retenu.
- **Reconnaître** (QCM) : choisir le sens parmi 4 propositions.
  - Les pièges viennent du même thème, de préférence avec le même type de mot.
  - Deux propositions n'ont jamais la même traduction (R4).
- **Écrire** : écrire le mot à partir du français.
  - **Verdicts** : juste, accent oublié, article manquant, faux. Le caractère « / » sépare les réponses acceptées. Reprends exactement la normalisation du prototype.
  - **Synonymes** : un autre mot du contenu qui a la même traduction est jugé juste, avec la mention « on attendait… » (R4).
  - **Indices** : d'abord les initiales, puis la moitié des lettres. Une bonne réponse obtenue avec un indice compte comme « presque ».
  - **Saisie** :
    - une barre d'accents sous le champ (espagnol : á é í ó ú ü ñ ¿ ¡ ; italien : à è é ì ò ù) ;
    - un champ marqué avec la langue étudiée, sans correction automatique ni majuscule automatique.
- **Note FSRS** : reprends la correspondance verdict → note du prototype, avec une contrainte (R3).
  - Le temps de réponse peut faire passer de « Bien » à « Facile », mais jamais une bonne réponse en échec.
  - Le seuil de temps est proportionnel à la longueur de la réponse.
- **Fonctions pures à écrire et à tester dès maintenant**, même si rien ne les affiche encore :
  - **magnitude d'un mot** (D4) :
    - 7 si le mot n'a jamais été vu ;
    - une magnitude de moins par exercice retenu, un exercice qui n'existe pas pour ce mot comptant comme franchi ;
    - 1 quand toutes ses cartes, hors conjugaison, ont une stabilité d'au moins 21 jours ;
  - **comète** : une carte ratée au moins 6 fois ;
  - **mot écrit sans aide** : la carte Écrire est retenue.
- **Enregistrement des réponses** : chaque réponse va dans `reviews` avec de quoi recalculer plus tard la lumière du familier : l'exercice, le verdict, l'indice utilisé ou non, la durée et la note.

## Architecture

- **`src/features/srs/`** : le domaine, en fonctions pures, sans Svelte ni Dexie. On y trouve la planification (une enveloppe autour de `ts-fsrs`), la file de la séance, le déblocage, la notation et la magnitude. Toute fonction qui dépend de l'heure reçoit `now` en paramètre.
- **`src/features/exercises/`** : un registre d'exercices.
  - Chaque exercice déclare s'il existe pour un mot donné, construit sa question, corrige la réponse et a son propre composant.
  - J1 en implémente deux. Les quatre autres s'ajouteront plus tard sans toucher au reste.
- **`src/features/session/`** : le déroulé de la séance et ses écrans.
- **`src/content/`** :
  - le chargement et l'analyse des fichiers de mots, langue par langue et seulement au besoin ;
  - les mêmes identifiants `langue:mot` que le prototype, pour pouvoir importer un jour sa progression.
- **Schéma** : toute évolution passe par une migration, avec sa fixture et son test.

## Écrans J1 (fonctionnels, sans travail graphique)

- **Accueil** :
  - un choix de langue simple ;
  - au premier lancement, un bouton « Je débute » (le test de niveau viendra plus tard) ;
  - le résumé de la séance du soir (révisions, mots nouveaux, durée estimée) ;
  - le bouton Commencer.
- **Séance** :
  - **progression** : un point par question, coloré selon le résultat ;
  - **introduction** de chaque mot nouveau : le mot, la traduction, l'exemple et l'écoute ;
  - **questions** et **retour immédiat** : verdict et bonne réponse ;
  - **bilan** en fin de séance ;
  - **quitter** demande confirmation dès qu'au moins une réponse a été donnée ;
  - l'indicateur « séance en cours » de J0 reste actif pendant toute la séance.
- **Voix** :
  - porte `tts.js` du prototype en TypeScript, avec ses tests ;
  - s'il n'y a pas de voix pour la langue, le bouton d'écoute disparaît et l'appli le signale une seule fois.

## Vérifications

- **Tests unitaires** :
  - la notation : accents, articles, « / », synonymes, indices ;
  - la correspondance verdict → note (R3) ;
  - la file de séance : ordre, plafonds, quota de mots nouveaux, frontière de 4 h et changement d'heure ;
  - le déblocage, la magnitude et les comètes.
- **Simulation** :
  - porte `simulate.mjs` sur le nouveau moteur (90 jours) et compare ses résultats à ceux du prototype : charge quotidienne, mots vus, mots retenus ;
  - si le lancer modifie des fichiers du prototype, copie-le d'abord dans un dossier temporaire ;
  - donne-moi le tableau des écarts : un écart de plus de 10 % doit être justifié ou corrigé.
- **Playwright** (émulation mobile, horloge simulée) : premier lancement → Je débute → séance de 6 mots → lendemain → révisions dues → export, qui doit contenir les cartes et les réponses.
- **`docs/test-telephone.md`** : ajoute les vérifications J1 (clavier, accents, voix, quitter une séance, reprise après mise en veille).

## Façon de travailler

1. Propose-moi un plan court (le domaine, le schéma modifié, la liste des composants) et **attends mon accord**.
2. Avance par petits commits, avec `npm run verify` vert à chaque fois.
3. À la fin, donne-moi :
   - ce qui marche sur Pages ;
   - le tableau de la simulation ;
   - ce qui reste à vérifier sur téléphone ;
   - les règles du prototype que tu as trouvées ambiguës.

## Hors J1

La phrase à trous, la dictée, la Répétition, la conjugaison, le test de niveau, les séances de comètes, la navigation à onglets, le familier, la carte et les jetons.
