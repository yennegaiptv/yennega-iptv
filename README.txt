YENNEGA IPTV — VERSION PLATE (SANS SOUS-DOSSIER)

Tous les fichiers sont à la racine du dossier. Aucun sous-dossier et aucune Cloud Function.
Pages : index, inscription, connexion, offres, paiement, mes-commandes, mon-compte, admin.
Firebase : Authentication Email/Password + Cloud Firestore. Paiement OM/Moov à vérification manuelle.

UID administrateur configuré dans firestore.rules : S5LhjYqgztUQRktO3GEni6SboAx2

MISE EN SERVICE :
1. Activer Authentication > Email/Password dans Firebase.
2. Créer la base Firestore.
3. Publier le contenu de firestore.rules dans Firestore > Règles.
4. Héberger tous les fichiers à la racine d'un site HTTPS (GitHub Pages).
5. Se connecter avec le compte Firebase dont l'UID est exactement celui ci-dessus.
6. Ouvrir admin.html pour créer les offres et configurer les numéros Orange/Moov et les instructions.
7. Sur Android Chrome : menu ⋮ > Installer l'application.

SÉCURITÉ ET LIMITES : l'UID est autorisé par les règles Firestore, pas par un rôle éditable dans le navigateur. Les clients ne peuvent pas confirmer leur propre paiement ni activer leur commande. Les paiements doivent être contrôlés auprès de l'opérateur avant validation manuelle. Le service nécessite Internet pour Firebase ; le cache PWA ne rend pas les données Firebase disponibles hors ligne. Testez avec des comptes de test avant ouverture au public.
