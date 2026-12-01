# Test J0 sur un vrai téléphone Android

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

## Déboguer avec `chrome://inspect`

1. Téléphone : Paramètres → À propos → appuyer 7 fois sur « Numéro de build » pour activer les options pour les développeurs, puis activer **Débogage USB**.
2. Brancher le téléphone en USB à l'ordinateur et accepter l'empreinte de l'ordinateur sur le téléphone.
3. Ordinateur : Chrome → `chrome://inspect/#devices`, cocher « Discover USB devices ».
4. Sous le téléphone, la page Verbaria (ou l'appli installée) apparaît → **inspect**.
5. Onglets utiles :
   - **Console** : erreurs au démarrage ;
   - **Application** → IndexedDB `verbaria` (tables), Service workers (version active, « Update on reload »), Storage (quota, persistance) ;
   - **Network** → case « Offline » pour simuler le mode avion.
