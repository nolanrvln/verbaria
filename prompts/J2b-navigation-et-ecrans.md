# J2b — Navigation, Nuit, Registre, Réglages

> À coller dans Claude Code, dans `verbaria-final`. Prérequis : J2a fusionné dans `main` (`7bfd89a`), `docs/cadrage.md` à jour.

## Avant de coder

1. Lis `CLAUDE.md`, `docs/cadrage.md` (D1–D12, R1–R6), puis les § 4.1, 4.2, 4.6, 4.8 et 4.9 de `docs/rapport-de-reference.md`. Si ce fichier manque, lis-le dans `../verbaria/docs/` (lecture seule).
2. Relis le code réel avant de proposer quoi que ce soit : `src/app/App.svelte` (l'aiguillage actuel par `screen`), `src/app/screens/HomeScreen.svelte` et `DataScreen.svelte`, `src/app/session-lock.svelte.ts`, `src/features/session/{SessionScreen,QuitDialog,TonightSummary,CometButton}.svelte`, `src/features/session/store.ts`, `src/features/srs/{day,mastery,focus}.ts`, `src/features/tts/speech.svelte.ts`, `src/texts/`, `src/db/{types,migrations}.ts`, `scripts/check-content.mjs`.
3. Crée la branche `j2b-navigation` depuis `main`.
4. Propose un plan en commits courts (8 à 12) et **attends mon accord**. Ensuite : un commit par étape, `npm run verify` vert avant chacun.

## Périmètre

### 1. Coquille et navigation (rapport § 4.1)

- **4 onglets en bas** : Nuit (accueil), Ciel, Familier, Registre. Le Ciel et le Familier sont des **écrans d'attente** sobres (« bientôt », un texte par édition) : leurs contenus arrivent en J2d et J2c. Leurs composants sont toutefois déjà à leur place définitive (`src/features/sky/SkyTab.svelte`, `src/features/familiar/FamiliarTab.svelte`).
- **Écrans poussés** (avec un bouton ‹) : Réglages, Séance, Test de niveau, Démonstration. Pas de barre d'onglets sur un écran poussé.
- **Un routeur minimal, sans dépendance**, dans `src/app/nav/` : une pile `{ tab, pushed[] }` en état Svelte, des fonctions pures testées (`push`, `pop`, `selectTab`, `back`), et un adaptateur pour l'historique du navigateur. `App.svelte` ne fait plus qu'afficher l'état du routeur.
- **Retour Android** (`popstate`) : écran poussé → onglet → Nuit → sortie de l'appli. Quitter un onglet autre que Nuit pour un autre onglet _remplace_ l'entrée d'historique, au lieu d'en ajouter une. Il reste donc au plus une entrée entre Nuit et la sortie.
- **Pendant une séance**, le retour ouvre le `QuitDialog` existant dès qu'au moins une réponse a été donnée, puis remet l'entrée d'historique si l'élève annule. Sans réponse, il quitte directement. Le verrou « séance en cours » (R2) reste levé tant que la séance est affichée.
- **Rechargement** : l'appli repart toujours de la Nuit. Pas de lien direct vers un écran poussé, et surtout pas vers une séance.
- **Mémoire de l'écran** : chaque onglet garde sa position de défilement le temps de la session de l'appli. Rien n'est stocké dans la base.
- **Accessibilité** : la barre d'onglets est une `nav` avec `aria-current`. Les cibles tactiles font au moins 44 px, et le focus est placé sur le titre de chaque nouvel écran.

### 2. En-tête commun aux onglets

- **Pastille de langue** : un toucher ouvre le choix, un second choisit (`setActiveLang`). Elle remplace les boutons radio de `HomeScreen`.
- **Série** : le nombre de nuits d'observation d'affilée.
  - Une **nuit d'observation** est une journée (de 4 h à 4 h, `dayKey`) avec au moins une réponse dans la langue active.
  - Écris-la une seule fois, dans une fonction pure testée qui travaille à partir des `reviews` (`observedNights`). Le sommeil du familier (J2c), l'éclipse et les jetons (V2) s'en serviront.
  - Une lune s'affiche, qui grossit jusqu'à la pleine lune au 7ᵉ jour, avec le nombre en texte accessible.
- **Jetons** : rien à l'écran en V1, pas même une place vide. L'en-tête doit seulement pouvoir accueillir cet élément plus tard sans être refait.
- **Roue** : elle ouvre Réglages.

### 3. Nuit (rapport § 4.2, version V1)

- **Emplacement du familier** : un composant `FamiliarSlot` vide de contenu, avec une hauteur fixe, que J2c remplira. N'invente aucun dessin.
- **Un seul conseil à la fois** : une fonction pure `pickTip(context)` qui parcourt une **liste ordonnée de règles**. On ajoute une règle sans toucher aux autres. En V1, trois règles sont actives, dans cet ordre :
  1. passer le test de niveau : l'élève a choisi « Je débute » et a commencé moins de 20 mots. Aujourd'hui, « Je débute » enregistre un placement A1 au rang 0, qu'on ne peut pas distinguer d'un test. Ajoute donc `source: 'beginner' | 'test'` à `Placement` dans la migration v4. Pour les profils existants : `beginner` si le niveau est A1 au rang 0 ou sans rang, `test` sinon ;
  2. au moins 3 comètes à capturer (`countComets`) ;
  3. aucune voix pour cette langue (`shouldWarnNoVoice`).
     Les règles « accessoire offert », « éclipse » (V2) et « évolution proche » (J2c) sont nommées dans un commentaire à leur rang, sans code. Un conseil s'écarte d'un toucher, jusqu'au lendemain (4 h). Cet état peut rester en mémoire.
- **Résumé de la séance du soir** : reprends `TonightSummary`.
- **Aperçu du ciel**, en chiffres provisoires (J2d le remplacera par la carte) :
  - étoiles découvertes (mots avec au moins une carte) ;
  - constellations achevées : une seule fonction pure, `isConstellationComplete`. Un thème est achevé quand tous ses mots sont « écrits sans aide » (D4) ou présumés connus (D11). La carte (J2d) et les accessoires offerts (V2) la réutiliseront ;
  - comètes.
- **Dernier mot observé** : le mot de la dernière réponse, avec sa traduction et un bouton d'écoute.
- **Bouton Commencer** : toujours visible, au-dessus de la barre d'onglets. Le bouton Comètes reste à côté, quand il y a des comètes.
- **Langue sans profil** : garde le choix actuel « Je débute » ou « Test de niveau ». La première ouverture complète (§ 4.9, éveil du familier) relève de J2c.
- Pas de raccourcis Journal du soir ni Traduire et dire : ils arrivent en V2.

### 4. Registre (rapport § 4.6)

- **Résumé** : réponses du jour, taux de bonnes réponses sur 30 jours, total des réponses, révisions prévues sur 7 jours, dont demain. Tout est calculé pour la langue active, avec des jours qui commencent à 4 h.
- **Détails** :
  - un graphique en barres des 30 derniers jours, en SVG simple, avec son **tableau accessible** à côté (repliable) ;
  - un **entonnoir** des exercices : pour n = 1 à 6, le nombre de mots dont l'exercice n est retenu (stabilité d'au moins 4 j, D4). Les mots présumés connus (D11) sont comptés **à part**, sur une ligne distincte.
- Les calculs vont dans `src/features/stats/` : des fonctions pures, testées sur des fixtures, et pas de requête dans les composants.

### 5. Réglages (rapport § 4.8, écran poussé, sections repliables)

- **Apprentissage** : mots nouveaux par jour (0 à 20), révisions au plus par séance (20 à 200), refaire le test de niveau (D11 : aucune carte supprimée). Ces réglages sont propres à la langue active (`profile.prefs`).
- **Langue et édition** : la langue étudiée. L'édition est liée à la langue (`EDITION` dans `store.ts`) : affiche-la, sans choix.
- **Voix et animations** : le choix de la voix (★ = voix naturelle, selon `score`), la vitesse propre à chaque langue, un essai d'écoute et les **animations réduites**. `settings.lowMotion` existe sans interface : branche-le, et respecte aussi `prefers-reduced-motion`, avec une classe sur la racine (invariant 7).
- **Micro** : l'état de l'avis Google (`micNotice`), avec la possibilité de le revoir. La traduction arrive en V2 : rien ici pour l'instant.
- **Données** : déplace ici le contenu de `DataScreen` (export, import, stockage persistant, versions, lien vers la démonstration), puis supprime `DataScreen`.
- **Correctif R1** : la voix choisie et la vitesse sont aujourd'hui dans `localStorage`, donc **absentes de l'export**. Déplace-les dans `profile.prefs`, avec une **migration v4** qui reprend les valeurs de `localStorage` présentes puis les efface (elle porte aussi `Placement.source`, voir § 3, et migre les fichiers d'export plus anciens), la fixture `tests/fixtures/db-v4.json`, et le test d'aller-retour export/import.

### 6. Contenu : traductions homographes (R4)

`check-content` signale 91 paires de « synonymes » (56 ES, 35 IT), dont une partie sont des **homographes** : le même mot français porte deux sens. Exemple : avec « neuf », R4 accepte _nueve_ quand on attend _nuevo_.

1. Classe chaque paire dans un tableau de ta réponse :
   - **vrais synonymes**, à garder (R4 les accepte) : _conseguir / lograr_, _benché / sebbene_, _cioè / ossia_… ;
   - **homographes ou sens différents**, à lever : _neuf_ (_nueve / nuevo_, _nove / nuovo_), _le vol_ (_volo / furto_), _la femme_ (_moglie / donna_), _la chemise_ (_camisa / carpeta_), _le plan_ (_mapa / plan / movida_), _le soir_ (_tarde / noche_), _la fête_, _la promotion_, _la nature / le caractère_ (_índole_), _la sortie_, _la plainte_, _mauvais_ (_brutto / cattivo_), _arriver_, _rester_ (_quedar / quedarse_), _de_, _à_, _plein_ (_mogollón_)… ;
   - **cas douteux** : je tranche.
2. Pour un homographe, **précise la traduction française**, pas l'identifiant : une glose courte entre parenthèses ou un équivalent plus précis, par exemple « neuf (9) » et « nouveau / neuf (pas vieux) », « le vol (en avion) » et « le vol (larcin) », « l'épouse » au lieu de « la femme » pour _moglie_. Les identifiants `langue:mot` ne changent pas (R6). Vérifie que la normalisation (`normalize.ts`, `norm` de `check-content`) sépare bien les deux clés, et que la phrase d'exemple reste cohérente.
3. Inscris les vrais synonymes admis dans `scripts/synonymes-admis.json`. `check-content` **échoue** sur toute paire qui n'y figure pas. Une nouvelle collision sera ainsi revue au lieu de passer en avertissement.
4. Ajoute un test unitaire : ces homographes ne sont plus synonymes pour `synonyms.ts`, et _conseguir / lograr_ l'est toujours.

### 7. Règles du dépôt

- Ajoute à `CLAUDE.md` : « Pas de pull request : une fois `npm run verify` vert sur la branche, fusion de `main` en avance rapide, puis push ; la CI et Pages partent de `main`. »
- Tous les textes passent par `src/texts/` : onglets, conseils, Registre, Réglages. Les onglets et les conseils peuvent être surchargés par édition (`textsFor(profile.edition)`).
- `store.ts` fait déjà 188 lignes : n'y ajoute rien, et crée des modules à part. Signale tout fichier de plus de 200 lignes.

## Hors périmètre

Le familier (lumière, évolution, sommeil, première ouverture complète), qui relève de J2c. La carte du ciel, qui relève de J2d. Les jetons, la boutique, l'éclipse, l'étoile filante, Traduire et dire et le Journal du soir, qui relèvent de la V2. Le modèle de traduction italien.

## Tests

- **Unitaires** :
  - le routeur : pile, retour, remplacement entre onglets, sortie à la Nuit ;
  - les nuits d'observation, la série et la lune ;
  - `isConstellationComplete` et `Placement.source` ;
  - `pickTip` : ordre, écart jusqu'au lendemain ;
  - les statistiques du Registre (frontière à 4 h, 7 jours, entonnoir, présumés connus à part) ;
  - la migration v4 depuis chaque version précédente, et l'export/import avec la voix et la vitesse ;
  - les homographes.
- **Playwright** (émulation mobile) :
  - passer d'un onglet à l'autre, puis revenir avec `page.goBack()` jusqu'à la Nuit ;
  - retour pendant une séance avec une réponse : la confirmation s'affiche ; annuler, puis quitter ;
  - Réglages : changer les mots nouveaux par jour, ce qui modifie le résumé du soir ;
  - activer les animations réduites ;
  - export depuis Réglages > Données ;
  - position de défilement gardée sur le Registre.
- Mets à jour les tests e2e existants qui passent par l'ancien `HomeScreen` ou par `DataScreen`.

## Preuve de fin

- `npm run verify` et `npm run test:e2e` sont verts.
- `check-content` ne signale plus que les synonymes admis.
- De nouveaux points sont ajoutés à `docs/test-telephone.md` : retour Android depuis chaque écran, sortie de l'appli depuis la Nuit, en-tête, conseils, Registre, Réglages, animations réduites, export.
- Fusion de `main` en avance rapide, push, Pages déployé. Ne supprime pas la branche avant que je le demande.
- En fin de travail, donne : la liste des commits, le tableau des homographes, les décisions prises en route (pour le § 8 du cadrage) et la taille des fichiers modifiés.
