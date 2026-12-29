# GREAT EXPERTIZ — Visites & réseaux

## Intégration préparée dans cette branche
- `Code.gs` : route publique `visit`, statistiques `adminVisits`, liste `adminSocialList`, enregistrement `adminSocialSave`.
- `public/track.js` : mesure une visite par session indicative de 30 minutes, avec identifiant aléatoire conservé dans le navigateur.
- `public/index.html` et `public/commande.html` : chargent le suivi après `config.js`.
- `public/admin.html` et `public/visites-reseaux-admin.js` : rubrique propriétaire « Visites & réseaux », statistiques, pages les plus vues, provenance, liens de suivi à copier et mise à jour manuelle des abonnés.
- Une case dans la rubrique permet d'exclure le téléphone ou navigateur du propriétaire.

## Données et limites
- Le module n'enregistre pas d'adresse IP, de nom ni de numéro de téléphone dans la feuille des visites.
- L'identifiant du navigateur est haché côté serveur avant stockage.
- Les visiteurs uniques sont approximatifs ; la source `src` et le domaine référent peuvent être falsifiés.
- Les visites sont conservées 90 jours dans la feuille active ; les anciennes lignes sont supprimées automatiquement au plus une fois par jour lors d'une nouvelle visite.
- Les actions d'administration des statistiques et des abonnés sont réservées au propriétaire.
- Les abonnés sont des valeurs saisies manuellement ; ils ne sont pas récupérés automatiquement depuis Facebook, Instagram ou les autres plateformes.

## Déploiement
Cette branche n'est pas fusionnée. Le fichier `public/config.js` et la copie `Code.gs` du dépôt pointent vers un backend identifié comme TEST (`MODE_TEST = true`). Ne pas fusionner ni déployer en production avant comparaison avec le projet Apps Script réellement actif, essais de bout en bout et validation explicite.
