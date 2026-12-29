# GREAT EXPERTIZ — Visites & réseaux

## Éléments préparés dans cette branche
- `Code.gs` : routes et fonctions de suivi + gestion des liens sociaux (copie backend V3.0.0-test uniquement).
- `public/track.js` : suivi minimal, sans IP, nom ni téléphone.
- `public/admin.html` + `public/visites-reseaux-admin.js` : rubrique propriétaire « Visites & réseaux ».
- `public/index.html` et `public/commande.html` : chargement du script de suivi après la configuration du backend.

## Sécurité et limites
- Les identifiants navigateur sont hachés avant écriture dans la feuille.
- Les visiteurs uniques sont approximatifs et dédupliqués par identifiant navigateur.
- Les sources `src` et les domaines référents sont indicatifs et peuvent être falsifiés.\n- Les visites de plus de 90 jours sont déplacées dans `Visites_Archives` lors d’une visite ultérieure ; l’onglet actif reste limité aux données récentes.
- Les visites sont limitées par cache et verrou d'écriture ; aucune adresse IP n'est enregistrée.
- Les liens sociaux sont modifiables par le propriétaire uniquement via les actions serveur.
- Le suivi est exclu sur l'appareil lorsque `geAnalyticsExclude=1` est présent dans son stockage local.

## Déploiement
Cette branche n'est pas fusionnée. Le backend du dépôt est marqué TEST : il ne doit pas être déployé en production sans comparaison avec le projet Apps Script réellement actif, tests et validation distincte.
