# YENNEGA IPTV

Gestion d'abonnements : site statique + Firebase (Authentication et Firestore), sans Cloud Functions.
Paiement Orange Money / Moov Money déclaré par le client puis vérifié à la main.

## Mise en service
1. Activer Authentication > Email/Password et créer la base Firestore.
2. Publier `firestore.rules` dans Firestore > Règles (**obligatoire après cette mise à jour**).
3. Héberger tous les fichiers à la racine d'un site HTTPS (ex. GitHub Pages) et ajouter ce domaine dans Authentication > Domaines autorisés.
4. Se connecter avec le compte administrateur (UID défini dans `app.js` et `firestore.rules`).
5. Dans Administration : créer les offres, saisir les numéros et le WhatsApp d'assistance.

Si vous aviez déjà un dépôt, supprimez-y `index.js`, `package.json` et `README.txt`.
Ne demandez jamais le code PIN d'un client. Ne vendez que des contenus que vous avez le droit de distribuer.
