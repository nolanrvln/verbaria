Tu vas reconstruire **Verbaria** sur des bases propres. Cette session ne couvre que le **jalon J0 : le socle**. Aucune fonctionnalité d'apprentissage pour l'instant.

## Contexte

Verbaria est une PWA pour apprendre le vocabulaire de l'espagnol d'Espagne et de l'italien, du niveau A1 au C1, en partant du français. Elle repose sur la répétition espacée (FSRS), six exercices progressifs, un habillage d'atlas céleste et un familier par langue. Elle marche hors ligne, sans compte ni serveur : toutes les données restent sur l'appareil, avec un export et un import.

- **Prototype de référence** : `../verbaria`, commit `7992c8e`. Il est en **lecture seule** : ne le modifie jamais.
- **Nouveau projet** : le dossier courant.
- **Cadrage** : `docs/cadrage.md` (lis les §§ 1 à 4, 6, 7 et 10).
- **Rapport du prototype** : `docs/rapport-de-reference.md` (lis les §§ 7, 8 et 10).

## Ce que le prototype faisait mal, et qu'on corrige dès J0

- Des fichiers énormes → des composants courts (moins de 200 lignes visé) et un dossier par fonctionnalité.
- Pas de typage → TypeScript strict partout.
- Tout l'état de jeu en vrac dans une table `settings` → des tables dédiées, un schéma versionné et des migrations.
- Une sauvegarde partielle → un export générique de toutes les tables, avec un test qui échoue si une table manque.
- Des textes éparpillés → un catalogue central.
- Du code seulement en local et des fins de ligne cassées → GitHub, une CI et un `.gitattributes`.

## Pile technique

- Svelte 5 (runes), TypeScript strict, Vite, `vite-plugin-pwa`, Dexie (IndexedDB).
- Vitest (avec `fake-indexeddb`) et Playwright pour les tests ; ESLint, Prettier et `svelte-check`.
- Les dernières versions stables de chaque outil.
- Des scripts qui marchent sous Windows comme sous Linux (pas de bash dans `package.json`).
- Aucune API qui casserait le cœur de l'appli dans Safari sur iPhone.

## Livrables J0

1. **Dépôt** : `.gitattributes` (`* text=auto eol=lf`), `.editorconfig`, un README court et un `CLAUDE.md` (contenu plus bas).

2. **Structure par fonctionnalité** :
   - `src/app/` : la coquille, le démarrage et les mises à jour ;
   - `src/db/` : le schéma, les migrations et les types ;
   - `src/features/backup/` ;
   - `src/texts/` ;
   - `src/content/` ;
   - `scripts/` et `tests/e2e/`.

   Les autres fonctionnalités viendront plus tard : ne crée pas de dossiers vides.

3. **Contenu repris tel quel** :
   - copie depuis le prototype les fichiers de mots ES et IT, les moteurs de conjugaison et `check-content.mjs`, en adaptant seulement les chemins ;
   - `npm run check:content` doit passer ;
   - **le contenu n'entre jamais dans IndexedDB** : il est livré avec l'appli, et la base ne garde que l'état de l'élève, référencé par l'identifiant `langue:mot`.

4. **Base de données Dexie, schéma v1** : des tables typées pour l'état de l'élève.
   - `meta` : version du schéma, date du dernier export, stockage persistant accordé ou non.
   - `settings` : les réglages globaux.
   - `profiles` : un par langue (édition, résultat du test de niveau, réglages propres à la langue).
   - `cards` : une carte par mot × exercice, avec son état FSRS. Les cartes sont créées au déblocage de l'exercice, pas d'avance.
   - `reviews` : chaque réponse, avec son verdict, sa note et sa durée.
   - `familiars` : un par langue.

   Les tables du jeu (jetons, boutique, journal…) arriveront plus tard par migration. Mets en place le mécanisme de migration et une fixture par version de schéma (`tests/fixtures/db-v1.json`), avec un test qui ouvre une base remplie et vérifie qu'elle reste intacte.

5. **Sauvegarde** :
   - **export** : un fichier `verbaria-AAAA-MM-JJ.json` qui contient `app`, `schemaVersion`, `exportedAt` et **toutes** les tables (en parcourant `db.tables`) ;
   - **partage** : par `navigator.share` avec fichier quand l'appareil le permet, sinon un téléchargement ;
   - **import**, dans cet ordre :
     - valider le fichier ;
     - le migrer s'il vient d'une version plus ancienne, ou le refuser clairement s'il vient d'une version plus récente ;
     - demander confirmation ;
     - remplacer toutes les données en une seule transaction ;
   - **tests** :
     - un aller-retour : base remplie → export → base vidée → import → contenu identique ;
     - un test qui échoue si une table manque dans l'export ;
   - **stockage persistant** : appeler `navigator.storage.persist()` au premier lancement, garder le résultat dans `meta` et l'afficher ;
   - **rappel d'export** après 7 jours d'usage depuis le dernier export : une fonction pure testée et un bandeau simple.

6. **Démarrage et mises à jour** :
   - la base s'ouvre et migre **avant** l'affichage, derrière un écran d'attente ;
   - en cas d'échec, un écran de secours propose d'exporter les données brutes ;
   - le service worker est en mode `prompt` : un bandeau « Nouvelle version », jamais de rechargement automatique ;
   - un indicateur global « séance en cours » bloque l'application d'une mise à jour.

7. **Textes** :
   - un catalogue typé dans `src/texts/`, en français uniquement ;
   - il est organisé par édition : une base (`uranographia`) et des surcharges (`toledo`, `sidereus`) ;
   - une clé manquante provoque une erreur de compilation ;
   - exemple : `start` vaut « Commencer », « Abrir el astrolabio » ou « Apri il cannocchiale » selon l'édition.

8. **Écrans J0**, minimes et sans travail graphique :
   - un accueil provisoire ;
   - un écran **Données** : stockage persistant (oui ou non), date du dernier export, boutons Exporter et Importer, version de l'appli et version du schéma.

9. **PWA** :
   - un manifeste (nom, icônes provisoires, `display: standalone`) ;
   - tout le nécessaire en précache, pour que l'appli marche hors ligne après la première ouverture ;
   - le chemin de base est `/verbaria/`.

10. **CI/CD avec GitHub Actions** :
    - à chaque push et à chaque pull request : lint, `svelte-check`, tests unitaires, `check:content`, build et tests Playwright ;
    - les tests Playwright tournent dans Chromium en émulation mobile :
      - l'appli se charge, passe hors ligne, se recharge et marche encore ;
      - un aller-retour export/import passe par l'interface ;
    - sur `main` : déploiement sur GitHub Pages.

11. **Dépôt GitHub `verbaria`** : crée-le avec `gh` et pousse le code. Arrête-toi et dis-moi exactement quoi faire si `gh` n'est pas authentifié, et aussi au moment d'activer Pages (Source : GitHub Actions).

12. **`docs/test-telephone.md`** :
    - les vérifications J0 sur un vrai Android : installer depuis Pages, passer en mode avion, relancer, exporter vers Drive, importer sur l'ordinateur, faire une mise à jour sans perte ;
    - comment déboguer avec `chrome://inspect`.

## Contenu du `CLAUDE.md` du dépôt

Les règles pour toutes les sessions futures :

- Lire `docs/cadrage.md` avant de travailler, et ne traiter que le jalon ou le chantier demandé.
- TypeScript strict, sans `any`. Un composant a une seule responsabilité ; signaler tout fichier qui dépasse 200 lignes.
- Tout texte d'interface passe par `src/texts/`.
- Toute nouvelle table vient avec une migration et une fixture, et entre automatiquement dans l'export (un test le garantit).
- Modifier les fichiers par petites éditions, jamais en réécrivant un fichier entier par script. Fins de ligne LF.
- Chaque fonctionnalité arrive avec ses tests. `npm run verify` (lint, types, tests, contenu, build) doit passer avant chaque commit.
- Le prototype `../verbaria` est en lecture seule.

## Façon de travailler

1. Lis les deux documents et le prototype (structure, `package.json`, `src/lib/data/`, scripts). Propose-moi un plan court (étapes, arborescence, schéma de la base) et **attends mon accord**.
2. Avance par petits commits, avec des messages en français, et `npm run verify` vert à chaque fois.
3. À la fin, donne-moi :
   - l'adresse GitHub Pages ;
   - ce qui reste à vérifier sur téléphone ;
   - les écarts éventuels par rapport à ce prompt.

## Hors J0

FSRS, exercices, séances, navigation à onglets, familier, carte, voix, micro et traduction. Ne les commence pas.
