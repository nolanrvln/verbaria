# Tests sur un vrai téléphone Android (J0, J1)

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

## Déboguer avec `chrome://inspect`

1. Téléphone : Paramètres → À propos → appuyer 7 fois sur « Numéro de build » pour activer les options pour les développeurs, puis activer **Débogage USB**.
2. Brancher le téléphone en USB à l'ordinateur et accepter l'empreinte de l'ordinateur sur le téléphone.
3. Ordinateur : Chrome → `chrome://inspect/#devices`, cocher « Discover USB devices ».
4. Sous le téléphone, la page Verbaria (ou l'appli installée) apparaît → **inspect**.
5. Onglets utiles :
   - **Console** : erreurs au démarrage ;
   - **Application** → IndexedDB `verbaria` (tables), Service workers (version active, « Update on reload »), Storage (quota, persistance) ;
   - **Network** → case « Offline » pour simuler le mode avion.
