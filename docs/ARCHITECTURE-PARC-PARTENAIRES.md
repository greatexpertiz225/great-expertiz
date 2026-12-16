# GREAT EXPERTIZ — Architecture du parc de partenaires et de véhicules

## Objectif

Gérer un réseau de partenaires sans supposer que GREAT EXPERTIZ possède les véhicules. Un partenaire peut être une personne ou une entreprise et déclarer plusieurs véhicules/engins. Chaque véhicule doit être consultable, modifiable et activable indépendamment.

## État constaté dans la branche de développement

- Le formulaire public enregistre actuellement une candidature dans `Candidatures GREAT EXPERTIZ`.
- Une candidature possède une seule ligne et un champ texte « Véhicule / engin » pouvant contenir plusieurs lignes.
- L'administration peut consulter les candidatures et modifier leur statut.
- Ce mécanisme n'est pas encore un véritable parc structuré : un véhicule ne possède pas encore son propre identifiant ni son propre statut.
- La feuille de candidatures historique contient 14 colonnes. Elle doit rester compatible avec les anciennes lignes.

## Modèle cible (sans effacer ni déplacer l'existant)

### 1. Candidatures GREAT EXPERTIZ — réception et instruction

Conserver les 14 colonnes actuelles et les références `GEC-...`. Cette feuille reste la boîte d'entrée des demandes de partenariat. Les candidatures historiques ne sont ni converties automatiquement ni supprimées.

Statuts de candidature : `À étudier`, `Contacté`, `Accepté`, `Refusé`.

### 2. Partenaires_GE — profil du partenaire accepté

Une ligne par partenaire, avec les colonnes :

- `PartenaireID` (identifiant serveur unique, préfixe `GEP-`)
- `ReferenceCandidature` (référence GEC d'origine)
- `DateCreation`, `TypePartenaire` (personne / entreprise)
- `NomOuRaisonSociale`, `ContactPrincipal`, `Email`
- `CommuneBase`, `Adresse`, `ZonesIntervention`
- `StatutPartenaire` (à vérifier / actif / suspendu / refusé)
- `NotesInternes`, `DateMiseAJour`

Un même partenaire ne doit être créé qu'une fois à partir d'une candidature acceptée. L'action doit être idempotente : répéter l'action ne crée pas de doublon.

### 3. Parc_Partenaires_GE — inventaire unitaire

Une ligne par véhicule ou engin, rattachée par `PartenaireID` :

- `VehiculeID` (identifiant serveur unique, préfixe `GEV-`)
- `PartenaireID`, `ReferenceCandidature`
- `Categorie`, `TypeVehicule`, `MarqueModele`
- `Immatriculation` (facultative, affichage masqué aux profils non autorisés)
- `CapaciteTonnes`, `CapaciteVolumeM3` (deux valeurs distinctes, jamais déduites l'une de l'autre)
- `ZoneIntervention`, `Disponibilite`
- `ChauffeurFourni` (oui / non / à confirmer)
- `PhotoURL`, `DocumentURL` (facultatifs, à activer après validation du stockage et des droits Drive)
- `StatutVehicule` (à vérifier / disponible / indisponible / suspendu / refusé)
- `DateCreation`, `DateMiseAJour`, `NotesInternes`

## Règles fonctionnelles

1. Le profil du partenaire et ses véhicules sont deux objets distincts.
2. Un partenaire peut avoir zéro, un ou plusieurs véhicules.
3. La modification ou suspension d'un véhicule ne doit pas supprimer ni suspendre automatiquement les autres véhicules.
4. La suspension d'un partenaire rend ses véhicules non affectables, sans effacer leur historique.
5. Un véhicule ne peut être proposé à une mission que si le partenaire et le véhicule sont tous deux actifs/disponibles.
6. Capacité en tonnes et capacité en m³ restent séparées.
7. Les données anciennes du champ texte restent visibles dans la candidature pour consultation; elles ne sont pas transformées automatiquement en fiches véhicules, car leur format n'est pas garanti.
8. Les données personnelles, immatriculations et documents ne sont accessibles qu'à l'administration autorisée.
9. Pas de suppression définitive dans le flux courant : désactivation et historique d'abord.

## Écrans d'administration prévus

- **Candidatures réseau** : consulter, contacter, accepter/refuser.
- **Partenaires** : fiche du partenaire, coordonnées, statut, nombre de véhicules.
- **Parc de véhicules** : une ligne par véhicule, recherche/filtre par catégorie, zone et disponibilité.
- **Fiche véhicule** : modifier ses caractéristiques, disponibilité et statut, consulter les documents lorsqu'ils seront activés.

## Sécurité et déploiement

- Toutes les actions de lecture/écriture du parc doivent vérifier côté serveur la session et le rôle propriétaire; masquer un bouton dans le HTML ne suffit pas.
- Les identifiants sont générés côté serveur. Le navigateur ne choisit jamais un identifiant de partenaire ou de véhicule.
- Les ajouts et mises à jour doivent utiliser un verrou Apps Script et vérifier les références avant écriture.
- Les nouvelles feuilles sont créées uniquement par une fonction de configuration explicitement exécutée, jamais à la simple consultation d'une page publique.
- Aucun appel de configuration, aucune migration et aucun test qui écrit dans Google Sheets ne sera exécuté sans autorisation.
- Le stockage photo/document est différé : aucun service payant ni partage public de fichiers n'est présumé autorisé.
- Cette spécification ne signifie pas que le backend Apps Script déployé est déjà modifié. Le code GitHub et le déploiement Google Apps Script restent deux opérations distinctes.

## Ordre de réalisation

1. Ajouter les fonctions backend sécurisées et les feuilles normalisées, avec compatibilité des candidatures historiques.
2. Ajouter l'action « Convertir en partenaire » idempotente lors de l'acceptation d'une candidature.
3. Ajouter l'enregistrement de plusieurs véhicules avec validation des champs et identifiants serveur.
4. Ajouter les écrans d'administration Partenaires et Parc de véhicules.
5. Vérifier statiquement les règles, puis préparer un test contrôlé séparé avant tout test réel sur Sheets.

---

## Implémentation GitHub — état du lot

Les éléments suivants sont maintenant présents sur la branche `ge-partners-multivehicles-no-otp` :

- Backend Apps Script : création explicite des onglets, lecture des partenaires et véhicules, promotion idempotente d'une candidature acceptée, ajout/modification d'un véhicule et mise à jour des statuts.
- Administration : nouvelle rubrique « Partenaires & parc », liste des partenaires, modification des profils, détail des véhicules, ajout/modification des caractéristiques et gestion indépendante des statuts.
- Lorsqu'une candidature est acceptée, le backend crée le profil partenaire une seule fois. Les lignes de véhicules déclarées dans l'ancien champ texte sont importées comme fiches provisoires « À vérifier » / catégorie « À classer ». Les capacités reconnues dans le texte sont seulement préremplies si une unité explicite (tonne ou m³) est trouvée; une vérification humaine reste nécessaire.
- Les liens photo et document HTTPS peuvent être enregistrés et consultés par l'administration. Le téléversement de fichiers depuis le formulaire public n'est pas inclus dans ce lot; aucun accès Google Drive ni partage de fichiers n'est présumé.

### Initialisation et déploiement

1. Publier la nouvelle version de `Code.gs` dans le projet Apps Script qui sert réellement le site. Le fichier GitHub n'est pas automatiquement déployé.
2. Dans l'administration, ouvrir « Partenaires & parc » et cliquer une seule fois sur « Initialiser le parc partenaires ». Cela crée les deux onglets dédiés si absents; les autres onglets ne sont pas modifiés.
3. Vérifier que l'URL de déploiement Apps Script configurée dans `config.js` pointe bien vers cette version.
4. Accepter une candidature de test contrôlée; vérifier la création d'une seule fiche partenaire et de ses fiches véhicules provisoires.
5. Ajouter, modifier et suspendre un véhicule; vérifier que les autres véhicules du partenaire ne changent pas.
6. Tester la suspension du partenaire et vérifier que le processus de mise en relation opérationnelle ne propose jamais un partenaire suspendu. Le présent lot expose les statuts et la disponibilité; le dispatch automatique n'est pas encore un module existant et n'est donc pas simulé ici.

### Limites avant mise en service

- Le code Apps Script de ce dépôt doit être déployé manuellement dans le bon projet Google Apps Script. Il ne faut pas supposer que le projet édité dans l'interface Google est identique.
- Le classeur de test doit être confirmé avant toute initialisation réelle.
- Aucun test d'écriture dans Google Sheets, aucun envoi de mail et aucun test Android réel n'ont été lancés.
- Le dépôt ne fournit pas encore un mécanisme de téléversement sécurisé de photos et pièces justificatives vers Drive; les champs actuels acceptent uniquement des liens HTTPS.
- Les statuts sont gérés; l'affectation automatique d'un véhicule à une commande, la disponibilité calendaire et les contrôles de documents réglementaires sont hors de ce lot.
