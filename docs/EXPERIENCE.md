# EXPERIENCE — Parcours et contenu des écrans

**Statut de validation :** les parcours et écrans de ce document sont validés par le demandeur pour le MVP le 28 décembre 2026, y compris l’inscription, la connexion et la récupération du mot de passe, les ressources, la recherche, l’assistant avec ses sources, le résumé et l’historique. Aucun parcours décrit ici ne constitue une preuve de construction ou de test.

## Repères

Ce document complète le [PRD validé](../_bmad-output/nexamind-ai/prd-nexamind-ai.md) et le [système visuel](DESIGN.md). Le MVP vise les collaborateurs et nouvelles recrues authentifiés dans un espace privé par compte (décision du 29 décembre 2026). Chaque personne gère uniquement ses propres ressources.

L’application utilise un menu latéral commun. L’écran d’accueil est le point d’entrée après connexion et met en avant la question à poser, avec les ressources et conversations récentes. Les ressources et conversations sont conservées et consultables après une nouvelle visite, conformément au PRD.

**Mot simple :** « indexer » signifie préparer un document pour que la recherche puisse retrouver ses passages. L’utilisateur voit « En cours » puis « Prêt », sans avoir à comprendre le traitement technique.

## Couverture du PRD

| Capacité du PRD | Écrans concernés | Parcours couvert |
|---|---|---|
| Créer un compte, se connecter, accès protégé (CAP-1) | Inscription, connexion, accueil | Créer un compte ou se connecter, puis ouvrir l’accueil ; accès interne refusé sans session. |
| Ajouter, organiser, consulter et indexer `.txt`, `.md`, PDF texte (CAP-2) | Ressources, détail de ressource | Ajouter et préparer un fichier, le retrouver, le consulter, le renommer ou le retirer. |
| Recherche textuelle ou sémantique (CAP-3) | Recherche et résultats | Saisir des termes ou une question, parcourir les ressources correspondantes et ouvrir un résultat. |
| Questions-réponses documentaires et résumé (CAP-4) | Assistant, détail de ressource | Poser une question, lire réponse et sources, ou demander un résumé d’une ressource. |
| Historique des échanges et recherches (CAP-5) | Historique, assistant, résultats | Retrouver après rechargement une conversation ou une recherche et reprendre le parcours. |
| Tableau de bord (CAP-1) | Accueil | Accéder aux fonctions principales, ressources récentes et conversations. |

## Parcours clés

### 1. Trouver une réponse

Connexion → accueil → saisir une question ou une recherche → consulter la réponse de l’assistant et ses sources → ouvrir le document source ou poser une question complémentaire.

Chaque réponse affiche ses sources sous le texte, avec le nom du document et un court extrait. Si aucune source pertinente n’est trouvée, l’assistant l’indique clairement et suggère d’essayer d’autres mots ou de vérifier les ressources disponibles. Il ne présente pas une supposition comme un fait.

### 2. Rechercher un document

Accueil ou Ressources → ouvrir la recherche documentaire → saisir un mot, une expression ou une question → consulter la liste des ressources pertinentes avec un extrait → ouvrir une ressource. Une recherche sans résultat invite à reformuler ou à ajouter un document. La recherche effectuée est retrouvable dans l’historique.

### 3. Ajouter et organiser une ressource

Accueil ou Ressources → sélectionner ou déposer un `.txt`, `.md` ou PDF texte → vérifier le nom → confirmer l’ajout → voir l’état « En cours » → voir « Prêt » → consulter, renommer ou retirer le document depuis sa ligne ou son détail.

Les PDF scannés ne sont pas pris en charge dans le MVP. En cas d’échec, expliquer le format attendu et permettre de réessayer. « Organiser » signifie renommer, retirer et ranger dans des dossiers à un seul niveau (décision du 29 décembre 2026) ; les sous-dossiers et les catégories restent hors périmètre. « Mettre à jour » remplace le fichier d’un document en gardant son nom et son dossier ; l’ancienne version est supprimée.

### 4. Résumer un document

Détail d’une ressource prête → choisir « Résumer » → voir le chargement → lire un résumé rattaché au document choisi et sa source → revenir au document ou copier le texte. Si le résumé échoue, proposer de réessayer sans perdre la ressource.

### 5. Reprendre une conversation ou une recherche

Menu Historique → parcourir les conversations et recherches récentes → sélectionner une entrée → relire le contenu et les sources → poursuivre la conversation ou relancer la recherche.

## Écrans et contenu

### Connexion

Maquette : [connexion.html](maquettes/connexion.html).

- Titre : « Connectez-vous à NexaMind AI ».
- Champs : adresse e-mail et mot de passe ; action principale « Se connecter ».
- Liens secondaires : « Créer un compte » et « Mot de passe oublié ? ».
- Après connexion réussie : ouvrir l’accueil. Les écrans internes sont réservés aux personnes connectées.
- Erreur : identifiants invalides, session expirée ou service indisponible sont présentés avec un message distinct et une action de reprise. Après expiration, conserver le retour vers l’écran demandé après reconnexion.

### Création de compte

Maquette : [inscription.html](maquettes/inscription.html).

- Titre : « Créer votre compte NexaMind AI » ; champs nom, adresse e-mail, mot de passe et confirmation du mot de passe.
- Action principale « Créer mon compte », lien « J’ai déjà un compte » vers la connexion.
- États : validation des champs, création en cours, puis compte créé. Si la confirmation d’adresse e-mail Supabase est activée, indiquer qu’il faut confirmer l’adresse avant l’ouverture de session ; sinon, ouvrir l’accueil. Une adresse déjà utilisée ou un service indisponible affiche une erreur corrigeable ou récupérable.
- Lien « Mot de passe oublié ? » depuis la connexion : demander l’adresse e-mail, confirmer l’envoi sans révéler si le compte existe, puis afficher les états d’envoi et d’échec.
- Maquette de récupération : [recuperation-mot-de-passe.html](maquettes/recuperation-mot-de-passe.html).

### Accueil — maquette : [accueil.html](maquettes/accueil.html)

- En-tête : « Bonjour, Alex », phrase courte sur la recherche des connaissances.
- Zone principale : « Que souhaitez-vous savoir ? », champ de recherche avec exemple métier, action « Demander à l’assistant ».
- Action d’appui : « Ajouter un document » avec formats acceptés.
- Ressources récentes : nom, type, date, état, action d’ouverture.
- Conversations récentes : sujet compréhensible, date, reprise.
- État vide : explication courte, bouton d’ajout et exemple de question. Pas de tableau vide sans conseil.

### Assistant — maquette : [assistant.html](maquettes/assistant.html)

- Fil de conversation avec question de l’utilisateur, réponse de l’assistant et heure facultative.
- Sous la réponse : panneau « Sources utilisées » avec nom du document et extrait pertinent ; chaque source ouvre le document.
- En bas : champ « Posez une autre question… » et bouton « Envoyer ».
- Actions secondaires possibles : copier la réponse, recommencer ou retourner à l’accueil.
- Réponse sans preuve : message explicite « Je n’ai pas trouvé cette information dans les ressources disponibles. » puis suggestion de reformulation ou d’ajout de document.
- Résumé : accessible depuis le détail d’une ressource ; résultat affiché comme contenu distinct, rattaché à cette ressource.

### Recherche documentaire et résultats

Maquette : [recherche.html](maquettes/recherche.html).

- Champ de recherche en langage simple, bouton « Rechercher », et exemples de requêtes.
- Résultats classés avec titre, extrait pertinent, type et action « Ouvrir » ; possibilité d’ouvrir l’assistant avec la question déjà saisie.
- Requête vide : ne pas lancer la recherche et expliquer quoi saisir. Chargement : « Recherche dans vos ressources… ». Aucun résultat : proposer une reformulation ou l’ajout de ressources. Erreur : conserver la requête et proposer « Réessayer ». Résultat complet : liste de résultats ou message explicite d’absence.

### Ressources — maquette : [ressources.html](maquettes/ressources.html)

- Titre « Vos ressources », explication indiquant qu’elles alimentent les recherches et les réponses.
- Action « Ajouter un document » et formats `.txt`, `.md`, PDF texte.
- Liste avec nom, type, date d’ajout et état (« En cours », « Prêt », « Échec ») ; actions pour ouvrir, ranger, mettre à jour, renommer et retirer. Après une mise à jour, la date affichée devient « Mis à jour le ».
- Un document lu mais pas encore préparé pour la recherche par le sens affiche « À indexer », ou « Indexation échouée » si la dernière tentative s’est arrêtée. Il reste trouvable par ses mots, et son détail propose « Réessayer ».
- Dossiers : « Tous les documents », « Sans dossier », puis chaque dossier avec son nombre de documents. Supprimer un dossier garde ses documents.
- Après sélection d’un fichier, montrer son nom et proposer « Ajouter à l’espace » ou « Annuler ».
- Ouvrir une ressource pour consulter son contenu et choisir « Résumer ».
- Détail : nom et contenu du document, état de préparation, action de résumé et retour à la liste. Une ressource pas encore prête explique qu’elle n’est pas encore disponible pour la recherche.
- Pour un PDF, le détail montre le texte seul, le dit, et propose « Voir le PDF d’origine » dans un nouvel onglet.
- Maquette du détail et du résumé : [detail-ressource.html](maquettes/detail-ressource.html).
- État vide : dire qu’aucun document n’a encore été ajouté et donner une action claire.
- « Charger la démonstration » ajoute cinq documents fictifs ; le bouton disparaît quand ils sont tous prêts.

### Historique

Maquette : [historique.html](maquettes/historique.html).

- Liste des échanges et recherches triés du plus récent au plus ancien ; chaque ligne montre le sujet, une date et ouvre le fil complet ou les résultats correspondants.
- Conserver questions, réponses et sources ensemble pour que le contexte soit compréhensible.
- État vide : « Vos conversations apparaîtront ici après votre première question. » avec action pour commencer.

## États communs

Exemples visuels : [états de l’interface](maquettes/etats.html).

| État | Présentation attendue |
|---|---|
| Vide | Dire ce qui manque et proposer une action utile (ajouter une ressource, poser une question). |
| Chargement | Garder la structure à l’écran et annoncer l’action en cours (« Recherche en cours… », « Préparation du document… »). Éviter les animations longues ou indéfinies. |
| Erreur | Expliquer en termes simples ce qui a échoué, conserver la saisie si possible, proposer « Réessayer ». Ne pas afficher un message technique brut. |
| Complet | Confirmer le résultat, montrer les prochaines actions pertinentes et rendre l’objet retrouvable dans sa liste ou son historique. |

## Détails des états par action

| Action | Vide / avant action | Chargement | Erreur | Terminé |
|---|---|---|---|---|
| Recherche ou question | Champ vide avec exemple concret ; bouton inactif tant qu’il n’y a pas de texte. | Afficher « Recherche dans vos ressources… » ou « Préparation de la réponse… ». | « La recherche n’a pas abouti. Réessayez. » Garder la question. | Afficher les résultats ou réponse et sources ; indiquer sans ambiguïté si aucune preuve n’a été trouvée. |
| Ajout de fichier | Aucune sélection ; formats acceptés visibles. | Ligne du fichier « Préparation… ». | Expliquer format invalide, fichier illisible ou échec de préparation ; proposer de choisir un autre fichier ou réessayer. | Fichier affiché comme « Prêt » et disponible dans la recherche. |
| Historique | Aucun échange, avec invitation à poser une première question. | Chargement de la liste sans masquer la navigation. | Dire que l’historique ne peut pas être chargé, avec action « Réessayer ». | Conversations datées ouvrables, y compris après rechargement. |
| Connexion | Formulaire prêt à recevoir les identifiants. | Bouton indique « Connexion… » et évite un double envoi. | Message compréhensible près du formulaire ; permettre de corriger les identifiants. | Accès à l’accueil. |
| Inscription / récupération | Formulaire clair et champs expliqués. | Désactiver le double envoi et annoncer l’action. | Garder les saisies sûres, expliquer la correction ou permettre de réessayer. | Compte créé ou confirmation d’envoi du lien de récupération. |
| Résumé | Ressource prête avec action « Résumer ». | Annoncer « Résumé en cours… ». | Garder la ressource consultable et proposer de réessayer. | Montrer le résumé et le document source associé. |
| Organisation d’une ressource | Actions visibles depuis la liste ou le détail. | Confirmer l’action en cours si elle n’est pas immédiate. | Ne pas perdre le nom ou la ressource ; permettre une reprise. | Afficher le nom mis à jour ou confirmer le retrait. |
| Accès protégé | Utilisateur non connecté dirigé vers la connexion. | Vérifier la session avant d’afficher un écran interne. | Session expirée : message et retour à la connexion, puis retour vers l’écran demandé. | Écran demandé accessible après connexion valide. |

## Hypothèses encore à confirmer

- **Typographie :** `Inter` si disponible, sinon police système `system-ui` ; choix proposé, pas une contrainte du PRD.
- **Retrait d’une ressource :** la confirmation supprime le fichier et ses passages/vecteurs ; les citations déjà enregistrées gardent leur titre et extrait avec l’indication « ressource retirée », et les résultats de recherche historiques sont indiqués comme indisponibles.
- **Recherche dans l’historique :** les recherches antérieures y figurent car le PRD parle d’historique des recherches ou échanges ; le format de reprise reste une proposition UX.

## Accessibilité et petits écrans

Sur mobile, le menu se replie, les colonnes deviennent une seule colonne et le champ pour poser une question reste facile à atteindre. Les états sont écrits et accompagnés d’un symbole ; la couleur ne porte jamais seule le sens. Les champs ont des libellés persistants, l’ordre clavier suit la lecture et les cibles tactiles sont assez grandes.

## Mesures de réussite liées à l’expérience

- Un nouvel utilisateur peut atteindre la recherche, poser une question et comprendre d’où vient une réponse.
- L’ajout rend visibles le format accepté, l’état de préparation et le résultat.
- Une réponse sans preuve est reconnue comme telle.
- Une conversation terminée se retrouve dans l’historique après rechargement.
