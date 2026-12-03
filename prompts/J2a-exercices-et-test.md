Jalon **J2a : les quatre autres exercices, le test de niveau et les comètes**. À la fin, chaque mot suit toute sa chaîne (Reconnaître → Écrire → Phrase à trous → Dictée → Répétition, plus la Conjugaison pour les verbes), l'élève peut se placer avec le test de niveau, et il peut lancer une séance qui ne travaille que ses comètes.

## Avant de commencer

- **Vérifie que J1 est bouclé** : `npm run verify` vert, CI verte, Pages à jour.
- **Suis `CLAUDE.md`.** Lis `docs/cadrage.md` (§ 6 : D3, D4, D5, D11, D12 ; § 7 : R3, R4) et `docs/rapport-de-reference.md` (§§ 2.2 à 2.5 et 4.7).
- **Lis le prototype** (`../verbaria`, en lecture seule) pour ces exercices, `listen.js`, le test de niveau et les comètes. **Reprends ses règles, pas son code.** Quand une règle du prototype contredit ce prompt, c'est ce prompt qui l'emporte : signale-le-moi.

## Exercices

Chaque exercice arrive avec ses règles (`exists`, `build`, `grade`) dans `catalog.ts` et son composant dans `registry.ts`, sans toucher au moteur. Le moteur gère déjà le déblocage et la magnitude.

- **Phrase à trous** (3)
  - Elle n'existe que si le mot se retrouve dans sa phrase d'exemple (reprends la règle du prototype).
  - On affiche l'exemple avec un trou, et sa traduction française comme aide.
  - La correction est celle d'« Écrire », mais sans synonymes : on attend la forme de la phrase.
- **Dictée** (4)
  - L'élève écrit le mot qu'il entend. Le chronomètre démarre à la fin de la lecture.
  - Sans voix pour la langue, la question est posée comme « Écrire » (D12).
  - Pas de synonymes.
- **Répétition** (5)
  - Elle n'existe que si le mot a une phrase d'exemple.
  - L'élève écoute la phrase, puis la redit au micro. Sans voix, la phrase s'affiche et il la lit.
  - **Notation automatique** :
    - porte `listen.js` en TypeScript, avec ses tests ;
    - la comparaison se fait mot à mot, sans tenir compte des accents ni de la ponctuation ;
    - au moins 85 % : juste ; au moins 60 % : presque ; sinon faux ;
    - les nombres dits en chiffres sont acceptés ;
    - les mots manqués sont soulignés au retour.
  - **Micro** (D5) :
    - avec réseau, reconnaissance du navigateur ;
    - sur ordinateur, `processLocally` si le navigateur le permet ;
    - sans réseau, sans reconnaissance ou micro refusé : auto-évaluation (« Bien dit », « Presque », « Raté »).
  - **Avant la première utilisation du micro**, un avis unique explique que l'audio passe par Google ; le choix est gardé en mémoire.
  - **Gestion des erreurs** : aucune parole, permission refusée, réseau coupé, coupure automatique sur Android. Chaque cas mène à un repli clair, jamais à un blocage.
  - **Notes** : juste → Bien, presque → Difficile, faux → À revoir. Le temps ne compte pas pour la Répétition.
- **Conjugaison** (6)
  - Pour les verbes que le moteur sait conjuguer, une fois Écrire retenu (déjà prévu dans `unlock.ts`).
  - **Une seule carte par verbe** : à chaque question, le temps et la personne sont tirés au sort parmi les temps ouverts au niveau (`tensesUpTo`, reprends la règle du prototype pour le niveau de référence).
  - La question affiche l'infinitif, la traduction, la personne et le nom du temps en français.
  - La correction : juste, accent oublié ou faux. Les pronoms réfléchis sont exigés.

**Dans chaque réponse enregistrée**, ajoute :

- l'exercice réellement présenté, quand il diffère de celui de la carte (Dictée posée comme Écrire) ;
- si la note vient d'une auto-évaluation.

Le familier (J2c) calculera sa lumière à partir de ces données. Il faut une migration v3, avec sa fixture et ses tests.

## Test de niveau

- **Principe** (reprends le prototype) :
  - il est adaptatif, avec deux tranches de mots par niveau, des plus courants aux moins courants ;
  - il s'arrête à la première tranche ratée ;
  - le point de départ est le premier mot de cette tranche. C'est un rang dans l'ordre d'apprentissage, pas seulement un niveau : complète `Placement`.
- **Mots sautés** (D11) : les mots placés avant le point de départ sont « présumés connus ».
  - Ils ne sont jamais proposés comme mots nouveaux et ne créent aucune carte.
  - Écris la fonction pure `isPresumedKnown`. Le familier (J2c) et le ciel (J2d) s'en serviront.
- **Accès** :
  - il est proposé à la première ouverture d'une langue, à côté de « Je débute » ;
  - on peut le refaire plus tard : un nouveau test ne supprime jamais de cartes existantes.

## Comètes (D12)

- **Une carte est une comète** quand elle a été ratée au moins 6 fois et que sa stabilité reste sous 21 jours. Elle est « capturée » dès qu'elle atteint 21 jours. Corrige `isComet` en conséquence.
- **La séance de comètes** ne travaille que ces cartes, dues ou non, dans la limite des réglages.
- **La séance ciblée par thème** : écris seulement la fonction du moteur, l'interface viendra avec la carte (J2d).
- **Accès provisoire** : un bouton sur l'accueil à partir de 3 comètes. La Nuit le remplacera (J2b).

## Contenu

`check-content` liste désormais les paires de synonymes de R4 (même traduction française dans une langue), sous forme d'avertissement et non d'erreur.

## Écran de démonstration

Depuis l'écran Données, un écran « Essayer les exercices » :

- il présente chacun des 6 exercices sur un mot tiré au sort, dans la langue active ;
- il **n'enregistre rien**.

Il sert à tester sur téléphone la voix, le micro et le clavier sans attendre des jours.

## Vérifications

- **Tests unitaires** :
  - l'existence et la correction de chaque exercice ;
  - la comparaison de la parole (seuils, accents, ponctuation, chiffres) ;
  - la conjugaison (tirage limité au niveau, réfléchis) ;
  - le test de niveau (arrêt, point de départ, présumés connus, refaire le test) ;
  - les comètes (entrée et capture) ;
  - la migration v3.
- **Simulation** : relance la simulation sur 90 jours avec la chaîne complète, et compare-la au prototype (charge quotidienne, mots vus, mots retenus, mots en magnitude 1). Donne-moi le tableau des écarts : un écart de plus de 10 % doit être justifié ou corrigé.
- **Playwright** (voix et reconnaissance simulées) :
  - une question de chaque exercice ;
  - la Répétition hors ligne, en auto-évaluation ;
  - le test de niveau jusqu'à un point de départ en A2 ;
  - une séance de comètes.
- **`docs/test-telephone.md`** : ajoute les vérifications J2a :
  - la permission du micro et l'avis Google ;
  - la Répétition en ligne, puis en mode avion ;
  - la Dictée sans voix ;
  - les accents en Conjugaison ;
  - le test de niveau ;
  - l'écran de démonstration.

## Façon de travailler

1. Propose-moi un plan court (fichiers, migration v3, ordre des étapes) et **attends mon accord**.
2. Avance par petits commits, avec `npm run verify` vert à chaque fois.
3. À la fin, donne-moi :
   - le tableau de la simulation ;
   - ce qui reste à vérifier sur téléphone ;
   - les règles du prototype qui contredisaient ce prompt.

## Hors J2a

La navigation à onglets et la Nuit, le Registre, les Réglages complets, le familier, la carte, les jetons, ainsi que Traduire et dire et le Journal du soir.
