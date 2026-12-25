# YENNEGA IPTV — Version GitHub simplifiée (fichiers à la racine)

Tous les fichiers sont placés au même niveau pour faciliter l'importation depuis Android dans GitHub :
- `index.html` : page web
- `style.css` : styles
- `app.js` : application web Firebase
- `index.js` + `package.json` : Firebase Cloud Functions (racine)
- `firebase.json` : configuration Firebase Hosting, Functions et Firestore
- `firestore.rules` : règles de sécurité Firestore

## Import dans GitHub depuis Android
1. Décompresser ce ZIP avec l'application Fichiers du téléphone.
2. Dans GitHub, ouvrir le dépôt puis **Add file → Upload files**.
3. Sélectionner les fichiers qui sont maintenant tous directement dans le dossier principal (pas de sous-dossiers).
4. Valider avec **Commit changes**.

## Déploiement Firebase
Installer Firebase CLI sur un ordinateur ou environnement compatible Node.js, se connecter avec `firebase login`, puis depuis ce dossier exécuter `npm install` et `firebase deploy`.
Activer Email/Password dans Firebase Authentication et créer la base Firestore. Le déploiement des Cloud Functions peut nécessiter le plan Blaze.

## Important
La configuration Firebase du front-end doit être vérifiée dans `app.js` avant publication. Le site prévoit la déclaration du paiement Orange Money/Moov Money et une vérification manuelle par l'administrateur. Ne demandez jamais le code PIN Mobile Money d'un client. Les abonnements doivent concerner des contenus distribués légalement.
