# Verbaria — rapport de référence pour la version finale

> Document de passation. Il décrit le **principe**, les **fonctionnalités**, les **règles chiffrées** et l'**architecture** du prototype Verbaria (décembre 2026), puis ce qu'il faut garder, corriger ou repenser pour repartir sur un projet propre.
> Prototype de référence : dépôt local `Documents/Claude Code/verbaria`, branche `main`, commit `7992c8e`.

---

## 1. Le principe en une page

**Verbaria** est une application pour apprendre le vocabulaire d'une langue étrangère (espagnol d'Espagne et italien, du niveau A1 au C1) en partant du français.

- **Le moteur** : la répétition espacée (algorithme FSRS, celui d'Anki). Chaque mot revient juste avant d'être oublié.
- **La progression** : chaque mot passe par des exercices de plus en plus exigeants, de reconnaître à écrire, comprendre à l'oreille et dire à voix haute.
- **L'habillage** : un **atlas céleste**. Chaque mot est une **étoile** qui brille de plus en plus, chaque thème une **constellation**, chaque niveau un **hémisphère** du ciel. Le travail quotidien s'appelle « la nuit d'observation ».
- **Le compagnon** : un **familier** propre à chaque langue (le lynx ibérique pour l'espagnol, la chevêche pour l'italien) grandit avec la vraie progression de l'élève et se déguise avec des objets gagnés.
- **Parler** : l'appli fait aussi parler. Elle permet de répéter des phrases au micro, de traduire ses propres phrases et de raconter sa journée.

**Contraintes de fond**
- Application web installable (**PWA**) pour Android et ordinateur.
- **Hors ligne** et **sans compte** : toutes les données restent sur l'appareil, avec export et import en fichier.
- Chaque langue est un **parcours séparé** : sa progression, son familier, ses jetons, sa boutique et son édition graphique.

**Ce qui la rend différente**
1. Une vraie rigueur pédagogique (FSRS, exercices progressifs, notation automatique fine).
2. Une progression rendue visible et poétique (le ciel se remplit), plutôt que des barres de pourcentage.
3. Une identité culturelle par langue (éditions graphiques, familier, accessoires, monnaie).

---

## 2. Pédagogie

### 2.1 Répétition espacée
- Algorithme **FSRS** (bibliothèque `ts-fsrs`), qui vise 90 % de mémorisation.
- **Une carte = un mot × un type d'exercice.** Chaque carte a son propre état FSRS.
- **Réglages** : 6 mots nouveaux par jour (de 0 à 20), 150 révisions au plus par séance (de 20 à 200). Les révisions les plus en retard passent en premier.
- **Journée d'observation** : elle commence à 4 h du matin, pas à minuit.
- **Mots coriaces (« comètes »)** : une carte ratée au moins 6 fois devient une comète. On peut lancer une séance qui ne travaille que ces mots.

### 2.2 Progression par mot : six exercices
| Ordre | Exercice | Ce qu'on fait | Magnitude visée |
|---|---|---|---|
| 1 | Reconnaître | QCM : choisir le sens parmi 4 (pièges du même thème) | 6 |
| 2 | Écrire | Écrire le mot à partir du français | 5 |
| 3 | Phrase à trous | Compléter la phrase d'exemple | 4 |
| 4 | Dictée | Écrire ce qu'on entend | 3 |
| 5 | Répétition | Écouter la phrase d'exemple et la redire au micro | 2 |
| + | Conjugaison (verbes) | Conjuguer à une personne et un temps du niveau | — |

- **Déblocage** : un exercice s'ouvre quand le précédent est retenu depuis **au moins 4 jours** (stabilité FSRS ≥ 4).
- **Exceptions** : la phrase à trous n'existe que si le mot est retrouvable dans son exemple ; la Répétition n'existe que s'il y a une phrase d'exemple. Sans voix de synthèse sur l'appareil, la dictée redevient « Écrire ».
- **Conjugaison** : la carte apparaît une fois « Écrire » retenu. Les temps s'ouvrent palier par palier (A1 : présent… C1 : subjonctifs composés).

### 2.3 Notation automatique
- **Verdicts** : juste, accent oublié, article manquant, faux. Le temps de réponse entre aussi dans la note FSRS.
- **Indices** (initiales, puis la moitié des lettres) : une bonne réponse avec indice compte comme « presque ».
- **Répétition** : comparaison mot à mot de ce que le micro a entendu, sans tenir compte des accents ni de la ponctuation. ≥ 85 % = juste, ≥ 60 % = presque, sinon faux. Les nombres dits en chiffres sont acceptés.

### 2.4 Magnitude d'un mot (l'éclat de l'étoile)
- **7** = jamais vu (étoile inconnue).
- **6 → 2** : une magnitude de moins par exercice retenu.
- **1** = maîtrisé (dictée retenue depuis au moins 21 jours).

### 2.5 Test de niveau
- **Principe** : test adaptatif, deux tranches de mots par niveau, des plus courants aux moins courants. Il s'arrête à la première tranche ratée.
- **Effet** : il place le point de départ, pour ne pas réapprendre ce qu'on sait déjà.
- **Raccourci** : un bouton « Je débute » permet de passer le test.

---

## 3. Contenu linguistique

| Langue | Niveaux | Mots | Conjugaison |
|---|---|---|---|
| Espagnol d'Espagne | A1 → C1 | 1 587 (517 / 466 / 229 / 199 / 176) | 14 temps (présent, passé composé, indéfini, imparfait, futur, conditionnel, impératif, subjonctifs, temps composés) |
| Italien | A1 → C1 | 1 499 (462 / 336 / 276 / 208 / 217) | 14 temps (dont passato remoto, auxiliaire essere, verbes en -isc-) |

**Format des données** : un fichier texte par niveau et par langue, une ligne par mot.
```
mot_cible|traduction_fr|type|exemple_cible|exemple_fr
# thème            ← change le thème des lignes suivantes
el/la estudiante   ← « / » sépare les réponses acceptées
```
- Les noms portent leur article (pour apprendre le genre).
- Types : n, v, adj, adv, prep, pron, det, conj, num, expr.
- **L'ordre des lignes = l'ordre d'apprentissage** (fréquence).
- L'identifiant d'un mot est `langue:mot` : il reste stable si on réordonne les lignes.
- Environ 85 thèmes par langue, ce qui donne autant de constellations.
- Un script vérifie le contenu : doublons, conjugaisons, phrases à trous impossibles.

---

## 4. Fonctionnalités, écran par écran

### 4.1 Navigation (pensée pour le téléphone)
- **4 onglets en bas** : **Nuit** (accueil), **Ciel** (carte), **Familier**, **Registre** (statistiques).
- **En-tête commun aux onglets** : une pastille de langue (changer de langue en deux touchers), la série de jours (une lune qui grossit jusqu'à la pleine lune au 7ᵉ jour), le solde de jetons et une roue qui ouvre les réglages.
- **Écrans « poussés »** (avec un bouton ‹) : Réglages, Séance, Test de niveau, Traduire et dire, Journal du soir.
- **Bouton retour d'Android** : il remonte écran poussé → onglet → Nuit → sortie de l'appli.
- **Quitter une séance** : si au moins une réponse a été donnée, l'appli demande confirmation.
- **Mémoire de l'écran** : chaque onglet garde sa position de défilement et son sous-onglet.

### 4.2 Nuit (accueil)
- Le **familier** dans son astrolabe, dont les étoiles s'allument au fil des thèmes complétés.
- **Un seul conseil à la fois**, choisi par ordre de priorité :
  1. un accessoire vient d'être offert ;
  2. passer le test de niveau ;
  3. au moins 3 comètes à capturer ;
  4. il ne manque qu'une nuit pour l'éclipse de la semaine ;
  5. l'évolution du familier est proche ;
  6. l'appareil n'a pas de voix pour cette langue.
- **Résumé de la séance du soir** : révisions, mots nouveaux, comètes, durée estimée.
- **Raccourcis** : Journal du soir et Traduire et dire.
- **Aperçu du ciel** : étoiles découvertes, constellations achevées, éclipse, comètes.
- **Dernier mot observé**.
- **Bouton Commencer**, toujours visible au-dessus de la barre d'onglets.

### 4.3 Séance
- Une **constellation de progression** en haut de l'écran : une étoile par question, colorée selon le résultat.
- **Introduction d'un mot nouveau** : le mot, la traduction, l'exemple, avec écoute du mot, de la phrase et « mot à mot ».
- **Questions** selon l'exercice (QCM, saisie avec clavier d'accents, phrase à trous, dictée, Répétition au micro).
- **Retour immédiat** : verdict, bonne réponse, réaction animée du familier, lumière gagnée.
- **Combo** : à partir de 3 bonnes réponses d'affilée.
- **Fin de séance** : bilan, jetons gagnés, évolution éventuelle (cinématique), chroma gagné éventuel.
- **Séances ciblées** : une constellation précise, ou seulement les comètes.

### 4.4 Ciel (la carte)
- **Un hémisphère par niveau** (A1 à C1). Les niveaux pas encore atteints restent dans la brume.
- **Constellations** : une par thème, placées en spirale dorée. Chaque thème a sa **figure gravée** (25 figures : Amphora, Navis, Lyra…) qui se dessine à mesure que les mots sont appris. Les étoiles allumées voisines sont reliées.
- **Gestes** : glisser, pincer, double-toucher pour zoomer. Boutons +, −, « tout le ciel ».
- **Libellés** : ils gardent la même taille à l'écran quel que soit le zoom ; les détails n'apparaissent qu'en s'approchant.
- **Fiche d'une constellation** : avancement, étoiles à revoir, liste des étoiles, bouton « Observer cette constellation ».
- **Fiche d'une étoile** : mot, traduction, exemple, écoute, historique des réponses, prochaine révision.
- **Recherche** : on tape un mot en langue étudiée ou en français, la carte vole jusqu'à l'étoile. Seules les étoiles déjà découvertes sont proposées.
- **Filtres** : à revoir, comètes, inconnues (les étoiles concernées pulsent, le reste s'estompe). Une **légende** explique les magnitudes.
- **Ciel vivant** :
  - la voûte tourne avec l'heure réelle ;
  - teinte d'aube et de crépuscule ;
  - vraie phase de la Lune ;
  - comètes qui dérivent ;
  - **étoile filante** à toucher : un vœu, +5 jetons, une fois par jour ;
  - **éclipse de la semaine** : 5 nuits d'observation dans la semaine, +25 jetons ;
  - pluie d'étoiles les jours de série.
- **Le familier** se pose sur la constellation conseillée (« 2 à revoir », « À découvrir ! »).
- **Styles de ciel** :
  - **toujours disponibles** : Gravure céleste, Tablas de Toledo, Sidereus Nuncius ;
  - **à débloquer** : Aurore boréale (3 constellations complètes ou achat), Cyanotype (7 jours d'affilée), Or et lapis-lazuli (10 constellations).

### 4.5 Familier (trois sous-onglets)
- **Compagnon** :
  - lumière accumulée, chroma (couleur et rareté), renommer ;
  - progression vers le stade suivant (lumière + maîtrise) ;
  - les 5 stades ;
  - **garde-robe** : porter ou enlever un accessoire.
- **Trésor** : solde, prochains objectifs (série, palier de maîtrise), réserve (éclipses protectrices, indices), historique des 15 derniers mouvements.
- **Boutique** : achat en deux touchers (prix, puis confirmation). Voir § 5.4.

### 4.6 Registre (statistiques)
- **Résumé** : réponses du jour, taux de bonnes réponses sur 30 jours, total ; révisions prévues sur 7 jours (dont demain).
- **Détails** : graphique des 30 derniers jours (avec tableau accessible), exercices maîtrisés par mot (entonnoir).

### 4.7 Parler
- **Répétition** (dans les séances) : voir § 2.2. Sans reconnaissance vocale, l'élève s'auto-évalue (« Bien dit », « Presque », « Raté »).
- **Traduire et dire** :
  1. On écrit une phrase ou un paragraphe en français (600 caractères au plus).
  2. L'appli traduit **sur l'appareil**.
  3. Elle fait dire chaque phrase au micro ; les mots ratés sont soulignés.
  4. Il faut atteindre 85 % pour continuer, ou avoir fait 3 essais.
  - Historique des 30 dernières traductions.
- **Journal du soir** :
  - trois questions : « Aujourd'hui, j'ai… » (passé), « En ce moment, je… » (présent), « Demain, je vais… » (futur) ;
  - réponses en français, puis traduction et prononciation ;
  - pages gardées par langue ;
  - 3 jetons pour le premier journal du jour.

### 4.8 Réglages (sections repliables)
- **Apprentissage** : mots nouveaux par jour, révisions au plus par séance, refaire le test de niveau.
- **Langue et édition** : langue étudiée, édition graphique.
- **Voix et animations** : choix de la voix (★ = voix naturelle), vitesse propre à chaque langue, essai d'écoute ; animations réduites.
- **Traduction et micro** : télécharger ou supprimer le module de traduction, état du micro.
- **Données** : exporter ou importer toute la progression (fichier JSON).

### 4.9 Première ouverture d'une langue
- Présentation de l'atlas, éveil du familier (couleur tirée au sort), puis test de niveau ou « Je débute ».

---

## 5. Motivation et jeu (règles chiffrées)

### 5.1 Lumière du familier
- **Par réponse** : juste 10, presque 5, faux 1.
- **Multiplicateur selon l'exercice** : Reconnaître 1, Écrire 1,3, Phrase à trous 1,4, Dictée 1,6, Répétition 1,7, Conjugaison 1,5.
- **Exercice préféré du familier** : ×1,5 (QCM pour le lynx, dictée pour la civetta).
- **Séance terminée** : +20.

### 5.2 Évolution : 5 stades
| Stade | Lynx | Civetta | Condition |
|---|---|---|---|
| 0 (A1) | Cachorro | Pulcino | Éclosion |
| 1 (A2) | Lince | Civetta | 8 000 de lumière **et** la moitié des mots A1 écrits sans aide |
| 2 (B1) | Lince real | Civetta di Minerva | 30 000 **et** la moitié des mots A2 |
| 3 (B2) | Lince astrónomo | Civetta galileiana | 70 000 **et** la moitié des mots B1 |
| 4 (C1) | Lince celeste | Civetta delle stelle | 120 000 **et** la moitié des mots B2 |

- **Sommeil** : le familier s'endort après 2 jours sans séance. Il ne perd rien.
- **Chroma (couleur)** :
  - tirée à l'éclosion : 85 % normale, 13 % rare, 2 % très rare ;
  - 30 jours d'affilée : chroma rare offert ;
  - séance parfaite (30 réponses ou plus, toutes justes) : 5 % de chances de monter d'un cran ;
  - pierre de chroma en boutique.

### 5.3 Jetons (écus, doblones, fiorini selon l'édition)
- **Séries et journal** :
  - 2 par nuit d'observation ;
  - bonus de série à 3, 7, 14, 30, 60, 100, 200 et 365 jours (10 → 1 200 jetons) ;
  - Journal du soir : 3 par jour.
- **Maîtrise et évolution** :
  - paliers de maîtrise par niveau (25, 50, 75, 100 % des mots écrits ; 10 → 75 jetons, multipliés de ×1 à ×3 selon le niveau) ;
  - 100 par évolution du familier.
- **Ciel** : étoile filante +5 ; éclipse de la semaine +25.
- **Récompenses à usage unique** : chaque récompense a une clé unique, donc impossible de la toucher deux fois.

### 5.4 Boutique (propre à chaque langue)
| Objet | Prix | Effet |
|---|---|---|
| Éclipse protectrice | 60 | Utilisée automatiquement pour sauver la série (1 ou 2 nuits manquées) ; 2 en réserve au plus |
| Longue-vue | 40 | 5 indices qui ne baissent pas la note |
| Accessoires lynx : sombrero cordobés / abanico / bufanda | 150 / 120 / 90 | Portés par le familier (un à la fois) |
| Accessoires civetta : maschera veneziana / paglietta / sciarpa | 150 / 120 / 90 | Idem |
| Astrolabe doré | 250 | Cadre doré du familier sur la Nuit |
| Ciel d'aurore | 300 | Débloque le style Aurore boréale |
| Pierre de chroma | 500 | Nouveau tirage de couleur ; on garde la meilleure |

**Accessoires offerts** quand toute leur constellation est apprise : vêtements, loisirs et météo en espagnol ; fêtes, transports et météo en italien.

---

## 6. Univers graphique (décisions et pistes)

- **Éditions par langue** : chaque édition a son vocabulaire (le bouton Commencer devient « Abrir el astrolabio », « Apri il cannocchiale »), ses polices, ses couleurs et son cadre.
  - **Uranographia Verbaria** (base, gravure céleste).
  - **Tablas de Toledo** (espagnol, astronomie d'Alphonse X, arc outrepassé, frise coufique).
  - **Sidereus Nuncius** (italien, Galilée 1610 : nuit vénitienne, rouge pompéien, frise cosmatesque, phases de la Lune).
- **Décision** : le **fond d'écran reste sobre** (une lueur douce, quelques étoiles). La richesse va au premier plan : familier, cartes, ornements.
- **Le dessin des compagnons n'est pas satisfaisant.** Les compagnons actuels sont dessinés en code (formes assemblées). Pistes explorées puis écartées : 3D temps réel, 3D simulé, faïence, vitrail, papier découpé, gravure.
- **Piste retenue à approfondir, « le familier est fait de ton vocabulaire »** :
  - silhouette bleu nuit dont le pelage se remplit des étoiles des mots appris ;
  - un seul contour doré calligraphié ;
  - seuls les yeux et les pinceaux d'oreilles en couleur.
- **À faire dessiner** par un illustrateur ou à partir de pistes générées par IA, puis animer en code.
- **Animations** : un réglage « Animations réduites » coupe les effets (et le réglage du système est respecté). Vibrations légères sur les actions.

---

## 7. Architecture technique du prototype

| Domaine | Choix |
|---|---|
| Interface | **Svelte 5** (runes), sans routeur (navigation maison avec l'historique du navigateur) |
| Outillage | **Vite**, `vite-plugin-pwa` (Workbox) pour l'installation et le hors ligne |
| Stockage | **IndexedDB via Dexie** : tables `words`, `cards` (mot × exercice), `reviews` (chaque réponse), `settings` (clé → valeur) |
| Répétition espacée | `ts-fsrs` |
| Voix | Web Speech API (`speechSynthesis`) : nettoyage du texte, découpage, reprise après veille, choix de la meilleure voix |
| Micro | Web Speech API (`SpeechRecognition`). **Sur Android, passe par Google et demande internet** |
| Traduction | **Transformers.js** + modèles **Opus-MT** quantifiés, dans un Web Worker, téléchargés une fois puis gardés en cache. Espagnol : `Xenova/opus-mt-fr-es` (≈ 125 Mo). Italien : `Helsinki-NLP/opus-mt-itc-itc` à convertir (pas de modèle direct français → italien) |
| Polices | @fontsource (IM Fell English, Cinzel, EB Garamond, Cormorant, Almendra) |
| Tests | Scripts Node : contenu, cœur (75 tests), sauvegarde, jetons, boutique, voix, parole, plus `svelte-check` |

**Organisation du code** : `src/lib/data` (contenu), `srs` (algorithme, progression, séances, statistiques), `companions` (familier, jetons, boutique, accessoires), `sky` (carte), `theme` (éditions), `translate` (module de traduction), `ui` (écrans).

**Clés de stockage `settings`** : `lang`, `edition:<langue>`, `srs`, `lowMotion`, `onboarded:<langue>`, `placement:<langue>`, `skyStyle:<langue>`, `voiceNotice:<langue>`, `familiar:<langue>`, `wallet:<langue>`, `shop:<langue>`, `journal:<langue>`, `mt-history:<langue>`.

---

## 8. Ce que le prototype a appris (à corriger dans la version finale)

1. **Fichiers trop gros** : la carte du ciel fait 719 lignes, la séance 501. Il faut découper dès le départ : rendu de la carte, gestes, fiches et effets dans des composants séparés ; un composant par type d'exercice.
2. **Textes éparpillés** : les libellés sont mélangés entre les éditions, les écrans et la logique. Il faut un vrai fichier de textes par langue d'interface et par édition.
3. **Stockage en vrac** : tout l'état de jeu (familier, portefeuille, boutique, journal) vit dans une table `settings` générique. Il faut des tables dédiées et une **migration versionnée** dès la v1.
4. **Pas de typage** : passer à **TypeScript** pour les modèles de données (mot, carte, familier, boutique).
5. **La sauvegarde ne couvre qu'une partie des données** : à vérifier pour la boutique, la garde-robe, le journal et l'historique de traduction. L'export doit couvrir *tout*, avec un test.
6. **Gros fichiers de modèles** : décider tôt où vivent les modèles de traduction (CDN Hugging Face, ou dans l'appli) et prévoir une version allégée.
7. **Jamais testé sur un vrai téléphone** : voix, micro, mémoire de la traduction, gestes. Il faut tester sur appareil à chaque étape.
8. **Code seulement en local** : publier le dépôt (GitHub) et déployer une préversion (GitHub Pages) dès le début.
9. **Hygiène du dépôt** : ajouter un `.gitattributes` pour fixer les fins de ligne. Les scripts d'édition ont transformé plusieurs fichiers en entier.
10. **Les dessins faits en code atteignent leur limite** : le style final des compagnons doit venir d'un vrai travail d'illustration.

---

## 9. Proposition de découpage pour le projet final

**Version 1 (cœur solide)**
1. Socle : TypeScript, structure par fonctionnalité, base de données versionnée, textes centralisés, déploiement continu.
2. Contenu espagnol et italien (reprendre tel quel les fichiers de données et les deux moteurs de conjugaison, qui sont fiables et testés).
3. Moteur : FSRS, 6 exercices, notation, test de niveau, séances.
4. Navigation mobile (4 onglets, en-tête, retour Android).
5. Familier : style graphique final, lumière, évolution, sommeil.
6. Carte du ciel (version allégée et découpée).
7. Sauvegarde complète et testée.

**Version 2 (enrichissements)**
- Boutique, accessoires et jetons.
- Parler : Répétition, Traduire et dire, Journal du soir, avec le modèle italien.
- Ciel vivant (étoile filante, éclipse, styles), recherche et filtres.

**Version 3 (pistes ouvertes)**
- Troisième langue, avec sa propre édition, son familier et sa céramique ou son motif culturel.
- **Carte du ciel** :
  - planètes de grammaire sur l'écliptique (un temps verbal par planète) ;
  - nébuleuses qui se condensent en constellations ;
  - expéditions hebdomadaires du familier ;
  - légendes à lire et dire par constellation achevée ;
  - timelapse du ciel.
- Pelage étoilé du familier, qui reflète le vocabulaire réel.

---

## 10. Ce qu'il faut reprendre tel quel du prototype
- `src/lib/data/` (contenu et format) et les moteurs de conjugaison `es/conjugacion.js` et `it/coniugazione.js`.
- `scripts/check-content.mjs`, la vérification du contenu.
- Les règles chiffrées des §§ 2 et 5 (déjà équilibrées par une simulation de 90 jours : `scripts/simulate.mjs`).
- `src/lib/tts.js` et `src/lib/listen.js` (voix et comparaison de la parole), avec leurs tests.
- Le principe du worker de traduction (`src/lib/translate/`).
