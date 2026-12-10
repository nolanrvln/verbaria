# Tests sur un vrai téléphone Android (J0, J1, J2a)

Adresse : `https://<compte>.github.io/verbaria/` (Chrome pour Android).

## Vérifications

Cocher chaque point ; noter la version d'Android et de Chrome.

1. **Installer depuis Pages**
   - Ouvrir l'adresse dans Chrome, attendre l'accueil.
   - Menu ⋮ → « Installer l'application » (ou « Ajouter à l'écran d'accueil »).
   - L'icône apparaît ; l'appli s'ouvre en plein écran, sans barre d'adresse.
   - Écran **Données** : noter « Stockage persistant » (l'installation favorise « accordé »).

2. **Mode avion**
   - Ouvrir l'appli une fois en ligne (le bandeau « Verbaria marche désormais hors ligne » apparaît).
   - Passer en mode avion, fermer l'appli (balayer dans les applis récentes), la relancer.
   - L'accueil et l'écran Données s'affichent.

3. **Exporter vers Drive**
   - Données → **Exporter** : la feuille de partage Android s'ouvre.
   - Choisir Drive ; vérifier le fichier `verbaria-AAAA-MM-JJ.json`.
   - « Dernier export » affiche la date du jour.

4. **Importer sur l'ordinateur**
   - Télécharger le fichier depuis Drive sur l'ordinateur.
   - Ouvrir l'adresse dans Chrome sur l'ordinateur → Données → **Importer** → choisir le fichier.
   - La confirmation montre la date de la sauvegarde et le nombre de lignes par table ; **Remplacer**.
   - « Données importées. » s'affiche.

5. **Mise à jour sans perte**
   - Après un nouveau déploiement sur `main`, rouvrir l'appli sur le téléphone (en ligne).
   - Le bandeau « Nouvelle version disponible » apparaît ; rien ne se recharge tout seul.
   - **Mettre à jour** : l'appli se recharge ; dans Données, la date du dernier export est conservée.
   - Si un bouton « Plus tard » a été choisi, la mise à jour s'applique au prochain lancement complet.

## Vérifications J1 : la première séance

6. **Premier lancement**
   - Accueil : choisir **Espagnol**, puis **Je débute**.
   - Le résumé « Séance du soir » affiche 0 révision, 6 mots nouveaux et environ 3 min.

7. **Voix**
   - Lancer la séance : la fiche du premier mot le lit à voix haute ; **Écouter** et **Écouter l'exemple** fonctionnent.
   - Sans voix espagnole (Paramètres → Synthèse vocale), le bouton d'écoute disparaît et un avis s'affiche **une seule fois**, en bas de l'écran ; il ne revient pas à la séance suivante.

8. **Reconnaître**
   - Le QCM propose 4 sens différents ; rater exprès un mot : point rouge, bonne réponse affichée, le mot revient quelques questions plus loin.
   - Les points de progression se colorent : vert pour juste, orange pour presque, rouge pour faux.

9. **Clavier et accents (Écrire)**
   - Écrire n'arrive qu'après plusieurs jours (Reconnaître retenu). Pour tester plus tôt, utiliser `chrome://inspect` et ajouter une carte `exercise: 2` dans IndexedDB.
   - Le clavier ne met **pas** de majuscule au début et ne corrige pas les mots ; il propose la disposition de la langue étudiée si elle est installée.
   - La barre d'accents (á é í ó ú ü ñ ¿ ¡) insère la lettre à l'endroit du curseur **sans fermer le clavier**.
   - Valider avec la touche Entrée du clavier. Taper « hóla » au lieu de « hola » : « Presque : erreur d'accent ».
   - **Indice** : d'abord les initiales (« h___ »), puis une lettre sur deux ; une bonne réponse obtenue avec un indice est comptée « presque ».

10. **Quitter une séance**
    - Avant toute réponse, **Quitter** revient directement à l'accueil.
    - Après une réponse, une confirmation est demandée ; **Continuer la séance** reprend la séance là où elle en était.

11. **Reprise après mise en veille**
    - En pleine séance, verrouiller le téléphone 2 minutes, puis le déverrouiller : la séance est toujours là, à la même question, et la voix marche encore.
    - Pendant la séance, si une mise à jour est disponible, rien ne se recharge ; le bandeau dit de terminer la séance.

12. **Lendemain**
    - Le lendemain soir (après 4 h du matin), l'accueil affiche des révisions (au moins les mots ratés) et 6 nouveaux mots ; la séance commence par les révisions.
    - Données → **Exporter** : le fichier contient des lignes `cards` et `reviews`.

## Vérifications J2a : les six exercices, le test de niveau, les comètes

Tout se teste sans attendre : **Données → Essayer les exercices** présente chaque exercice sur un mot tiré au sort, dans la langue active, sans rien enregistrer.

13. **Écran de démonstration**
    - Les six onglets (Reconnaître, Écrire, Phrase à trous, Dictée, Répétition, Conjugaison) affichent chacun une question ; **Autre mot** en tire une nouvelle.
    - Après quelques réponses, revenir à l'accueil : la « Séance du soir » n'a pas changé, et **Exporter** ne contient aucune réponse en plus.

14. **Micro : permission et avis Google**
    - Répétition → **Parler** : la première fois, l'avis « Avant d'utiliser le micro » explique que l'audio passe par Google.
    - **Utiliser le micro** : Chrome demande la permission ; l'accepter. Au deuxième essai, l'avis ne revient pas, même après avoir fermé l'appli.
    - Refaire avec des données vierges, choisir **M'auto-évaluer** : les Répétitions suivantes proposent directement « Bien dit / Presque / Raté ».
    - Refuser la permission du micro dans Chrome : un message clair, puis l'auto-évaluation (jamais d'écran bloqué).

15. **Répétition en ligne**
    - La phrase est lue, mais pas affichée. **Parler**, puis redire la phrase : « J'écoute… », puis le retour.
    - Bien dite : « Juste ». En sautant un ou deux mots : « Presque », les mots manqués soulignés, et « J'ai entendu : … ».
    - Dire un nombre de la phrase en chiffres (« tres » → le téléphone écrit « 3 ») : accepté.
    - Ne rien dire : Android coupe l'écoute au bout de quelques secondes → « Je n'ai rien entendu », avec **Réessayer** et **M'auto-évaluer**.

16. **Répétition en mode avion**
    - Activer le mode avion, puis Répétition : la phrase s'affiche, pas de bouton **Parler**, les trois boutons d'auto-évaluation sont là.
    - Couper le réseau _après_ avoir appuyé sur **Parler** : message « La reconnaissance demande une connexion », puis l'auto-évaluation.

17. **Dictée sans voix**
    - Désactiver la voix espagnole (Paramètres → Synthèse vocale → désinstaller les données espagnoles), relancer l'appli.
    - Onglet Dictée : la question s'affiche comme **Écrire** (le français, pas de bouton d'écoute). Un synonyme y est accepté.
    - Avec la voix : le mot est lu dès l'affichage, **Réécouter** le relit ; le chronomètre ne part qu'à la fin de la lecture.

18. **Accents en Conjugaison**
    - Onglet Conjugaison : infinitif, traduction, personne et nom du temps en français.
    - Taper la forme sans accent (« hablo » pour « habló ») : « Presque : erreur d'accent ».
    - Sur un verbe pronominal (« levantarse »), oublier le pronom (« levanto ») : « Faux » ; avec (« me levanto ») : « Juste ».

19. **Test de niveau**
    - Données vierges : l'accueil propose **Je débute** et **Passer le test de niveau**.
    - Le test pose des QCM ; l'étiquette « Niveau A1 », « Niveau A2 »… avance tous les deux bons mots. Une erreur l'arrête.
    - Le résultat donne le niveau et le premier mot du point de départ ; **Commencer ici** : la séance du soir propose des mots à partir de ce mot (aucun mot plus courant).
    - **Refaire le test de niveau** depuis l'accueil, avec un résultat plus bas : les cartes déjà commencées restent dans les révisions.

20. **Comètes**
    - Le bouton « ☄ Travailler mes comètes » n'apparaît qu'à partir de 3 cartes ratées au moins 6 fois. Pour le tester tôt, avec `chrome://inspect`, mettre `lapses: 7` et `stability: 2` sur 3 cartes de la table `cards`, puis recharger.
    - La séance ne contient que ces cartes, même si elles ne sont pas dues.

## Vérifications J2b : navigation, Nuit, Registre, Réglages

Depuis J2b, l'écran « Données » est dans **⚙ Réglages → Données** (avec « Essayer les exercices »). Le bouton Comètes apparaît dès la première comète.

21. **Retour Android**
    - Nuit → Registre → Ciel → Familier, puis le bouton retour du téléphone : on revient à la Nuit en un seul retour ; un second retour quitte l'appli.
    - ⚙ Réglages → Données → Essayer les exercices, puis retour, retour, retour : démonstration → Réglages → onglet de départ → Nuit.
    - Test de niveau ouvert depuis Réglages : le retour ramène aux Réglages.
    - Séance : retour avant toute réponse → la Nuit directement ; après une réponse → « Quitter la séance ? ». **Continuer la séance** garde la question en cours ; un nouveau retour redemande ; **Quitter** ramène à la Nuit, et le retour suivant quitte l'appli.
    - Fermer l'appli pendant une séance, la rouvrir : elle repart de la Nuit.

22. **En-tête**
    - La pastille de langue : un toucher ouvre le choix, un second change de langue ; la Nuit, le Registre et l'édition (bouton Commencer) suivent.
    - La lune grossit d'une nuit d'observation à l'autre (pleine au 7ᵉ jour d'affilée) ; elle tient encore le lendemain tant qu'on n'a pas manqué une nuit entière. TalkBack lit « N nuits d'observation d'affilée ».
    - L'en-tête reste visible en faisant défiler un onglet ; pas de place vide pour les jetons.

23. **Nuit**
    - Données vierges, **Je débute** : le conseil « test de niveau » s'affiche ; **Plus tard** l'écarte jusqu'au lendemain 4 h. Il disparaît pour de bon à 20 mots commencés, ou après un test.
    - Sans voix pour la langue : conseil « aucune voix ». Avec 3 comètes ou plus : conseil « comètes » (prioritaire sur la voix).
    - Séance du soir, aperçu du ciel (étoiles, constellations achevées, comètes), dernier mot observé avec **Écouter**.
    - Le bouton Commencer reste au-dessus de la barre d'onglets en faisant défiler ; après une séance, la Nuit est à jour.

24. **Registre**
    - Résumé : réponses du jour, taux sur 30 jours, total, révisions sur 7 jours dont demain (une réponse à 3 h compte pour la veille).
    - Graphique des 30 jours lisible sur petit écran ; **Voir le tableau** donne les mêmes chiffres.
    - Entonnoir des 6 exercices ; après un test de niveau, une ligne à part pour les mots présumés connus.
    - Faire défiler le Registre, ouvrir ⚙ puis revenir, ou passer par la Nuit puis revenir : même position, tableau toujours ouvert.

25. **Réglages**
    - Sections repliables, au pouce. **Mots nouveaux par jour** à 3 : la Nuit annonce 3 mots nouveaux.
    - **Voix** : liste des voix de la langue, ★ pour les naturelles ; **Essayer** lit une phrase ; la vitesse change la lecture en séance. Langue suivante : ses propres réglages.
    - Exporter, effacer les données de l'appli, importer : la voix et la vitesse choisies sont revenues.
    - **Animations réduites** : coché, plus aucune animation ; le réglage Android « Supprimer les animations » donne le même résultat, et l'appli le signale.
    - **Micro** : l'état de l'avis Google ; **Revoir l'avis** le fait réapparaître avant la prochaine Répétition au micro.

26. **Homographes**
    - Écrire avec « neuf (9) » : _nuevo_ est faux ; avec « nouveau / neuf (pas vieux) » : _nueve_ est faux. En italien, « le vol (larcin) » n'accepte pas _volo_.
    - Un vrai synonyme reste accepté avec « on attendait… » (_lograr_ pour « réussir à »).

## Vérifications J2b2 : identités stables

27. **Mise à jour sans perte**
    - Avant la mise à jour : un test de niveau fait (départ en A2 par exemple) et quelques séances ; noter la Nuit (mots nouveaux, étoiles, comètes) et le Registre (total, présumés connus).
    - Après la mise à jour (rechargement, nouvelle version installée) : la progression et le point de départ sont intacts. Mêmes chiffres dans la Nuit et le Registre, et la séance propose les mêmes mots nouveaux (pas de mot d'A1 déjà présumé connu).

## Vérifications J2c : le familier provisoire

28. **Première ouverture**
    - Une langue jamais ouverte : 3 écrans d'atlas propres à l'édition (Toledo pour l'espagnol, Sidereus pour l'italien), puis l'éveil (robe tirée au sort, nom proposé et modifiable au clavier du téléphone), puis « Je débute » ou le test de niveau.
    - Une langue déjà essayée avant la mise à jour : seulement l'éveil, à la prochaine ouverture de la Nuit ; la progression est intacte.
29. **Dessin**
    - Lynx et chevêche nets sur l'écran du téléphone, dans l'astrolabe de la Nuit et en grand dans l'onglet Familier ; animations fluides (respiration, clignement), sans saccade au défilement.
    - « Animations réduites » (réglage de l'appli ou du système) : le familier ne bouge plus.
30. **Séance**
    - À chaque réponse, le familier réagit (saut, hésitation, tristesse) et « +N » s'affiche sans décaler le bouton Suivant.
    - Au bilan : la lumière de la séance. Après une évolution : la scène (3 s au plus, bouton Passer), ou un fondu avec les animations réduites ; jamais de rechargement pendant la scène.
31. **Onglet Familier**
    - Nom, robe et rareté, lumière, jauge en anneau et texte du stade suivant, cinq stades (atteints, suivant en silhouette, autres voilés) lisibles sur un petit écran.
    - Renommer : le clavier ne masque pas le champ ; le nom tient après fermeture de l'appli.
32. **Sommeil**
    - Après 2 nuits sans séance, le familier dort sur la Nuit (yeux fermés, « z ») ; une réponse le réveille.
33. **Sauvegarde**
    - Export puis import sur le téléphone : le familier (nom, robe, stade), les séances terminées et les récompenses reviennent à l'identique.

## Déboguer avec `chrome://inspect`

1. Téléphone : Paramètres → À propos → appuyer 7 fois sur « Numéro de build » pour activer les options pour les développeurs, puis activer **Débogage USB**.
2. Brancher le téléphone en USB à l'ordinateur et accepter l'empreinte de l'ordinateur sur le téléphone.
3. Ordinateur : Chrome → `chrome://inspect/#devices`, cocher « Discover USB devices ».
4. Sous le téléphone, la page Verbaria (ou l'appli installée) apparaît → **inspect**.
5. Onglets utiles :
   - **Console** : erreurs au démarrage ;
   - **Application** → IndexedDB `verbaria` (tables), Service workers (version active, « Update on reload »), Storage (quota, persistance) ;
   - **Network** → case « Offline » pour simuler le mode avion.
