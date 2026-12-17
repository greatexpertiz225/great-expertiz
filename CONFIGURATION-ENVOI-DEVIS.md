# Configuration de l’envoi des devis GREAT EXPERTIZ

## Fonctionnement dans l’administration

Dans **Cotations**, sélectionner une ou deux cases avant de cliquer sur **Envoyer le devis** :
- **E-mail** : envoi du PDF en pièce jointe avec le service MailApp du compte Google Apps Script.
- **WhatsApp** : envoi direct depuis le serveur par l’API officielle WhatsApp Business Cloud de Meta. Aucun renvoi vers le téléphone et aucune validation manuelle dans WhatsApp.
- Les deux cases peuvent être sélectionnées pour lancer les deux envois dans la même action.

Chaque canal est traité séparément. Un échec WhatsApp ne bloque pas l’e-mail et inversement. Le journal GREAT EXPERTIZ conserve le résultat de chaque canal. Une réponse API positive signifie que le fournisseur a accepté la demande d’envoi ; elle ne constitue pas à elle seule une preuve de livraison au destinataire.

## Classeur Google Sheets de test obligatoire

Le code de cette branche est volontairement bloqué tant que l’identifiant d’une **copie de test** n’est pas renseigné. Dans `Code.gs`, remplacer `REMPLACER_PAR_ID_COPIE_DE_TEST` par l’identifiant d’un classeur Google Sheets distinct, créé en faisant une copie du classeur officiel. Ne jamais mettre l’identifiant du classeur officiel dans `SHEET_ID`. Le garde-fou `PROD_SHEET_ID` contient l’identifiant officiel et interdit son ouverture lorsque `MODE_TEST = true`.

Aucune donnée ni aucun onglet du classeur officiel ne doit être utilisé pour les essais. Après configuration de la copie, autoriser les services Google Apps Script nécessaires depuis le compte propriétaire.

## Configuration WhatsApp requise

Dans Google Apps Script > **Paramètres du projet** > **Propriétés du script**, renseigner les propriétés suivantes (ne jamais mettre les secrets dans le code ni dans GitHub) :

| Propriété | Valeur |
|---|---|
| `GE_WA_TOKEN` | Jeton permanent ou longue durée de l’application Meta autorisée |
| `GE_WA_PHONE_NUMBER_ID` | Identifiant du numéro WhatsApp Business Cloud |
| `GE_WA_API_VERSION` | `v27.0` (version Graph API documentée actuellement par Meta) |
| `GE_WA_QUOTE_TEMPLATE_NAME` | `ge_devis` |
| `GE_WA_QUOTE_TEMPLATE_LANG` | `fr` |

Le numéro WhatsApp Business doit être activé sur WhatsApp Cloud API et autorisé à envoyer des messages. La simple connexion de WhatsApp sur un téléphone ou WhatsApp Web ne suffit pas.

## Modèle à faire approuver dans Meta

Créer un modèle WhatsApp de catégorie **Utility**, langue **French (fr)** :

- Nom : `ge_devis`
- En-tête : **Document**
- Corps (avec exactement trois variables) :

`Bonjour {{1}}, veuillez trouver ci-joint votre devis GREAT EXPERTIZ portant la référence {{2}}. Montant du devis : {{3}} FCFA. Pour toute question, répondez à ce message.`

Le modèle doit être approuvé par Meta avant l’envoi. Le code transmet le PDF dans l’en-tête Document et renseigne :
1. le nom du client ;
2. la référence de commande ;
3. le montant total du devis.

## E-mail

L’adresse e-mail du client est lue depuis les informations de la commande. Si aucune adresse valide n’est disponible, le canal e-mail est marqué en échec sans empêcher un éventuel envoi WhatsApp.

## État actuel

Le code est ajouté à la branche de reconstruction GitHub. Il n’est ni fusionné ni déployé. Aucun vrai message ni e-mail n’a été envoyé pendant les vérifications. La configuration Meta, l’approbation du modèle, les autorisations MailApp et les essais réels restent à effectuer avant activation en production.
