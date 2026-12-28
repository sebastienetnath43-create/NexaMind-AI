# DESIGN — NexaMind AI

**Statut de validation :** le document sert de référence visuelle ; son contenu n’a pas de validation formelle globale consignée. La palette est indiquée comme validée dans le document. La typographie système reste une proposition de présentation, pas une exigence fonctionnelle.

## But et périmètre

Ce document décrit une direction visuelle pour le MVP, à partir du [PRD validé](../_bmad-output/nexamind-ai/prd-nexamind-ai.md). Il concerne les collaborateurs et nouvelles recrues qui cherchent des connaissances, importent des ressources ou reprennent une conversation.

Le produit adopte une interface de bureau d’abord, qui reste utilisable sur mobile. L’ambiance est calme, claire et professionnelle : la lisibilité des réponses et de leurs sources passe avant les effets décoratifs.

## Principes

1. **Commencer par la tâche.** La recherche et la question à l’assistant sont accessibles dès le tableau de bord.
2. **Montrer les preuves.** Une réponse de l’assistant distingue clairement son texte des documents qui l’appuient.
3. **Dire ce qui se passe.** Une ressource affiche un état compréhensible : en traitement, prête ou en erreur.
4. **Employer des mots simples.** L’interface dit « Ajouter un document », « Source » ou « Recherche » plutôt que des termes techniques comme « ingestion » ou « RAG ».
5. **Garder les actions prévisibles.** Les boutons principaux sont visibles, nommés par leur action et cohérents d’un écran à l’autre.

## Couleurs

Palette validée. Les couleurs servent aussi de repères, jamais seules : chaque état possède un libellé ou une icône.

| Rôle | Couleur | Usage |
|---|---|---|
| Encre | `#17233B` | Texte principal, titres, navigation active |
| Bleu principal | `#3158D8` | Action principale, liens, focus |
| Bleu profond | `#233FA8` | Survol et action pressée |
| Fond | `#F5F7FB` | Fond général de l’application |
| Surface | `#FFFFFF` | Cartes, champs, panneaux |
| Texte secondaire | `#64718A` | Aides, dates et détails |
| Bordure | `#E2E7F0` | Séparation des zones |
| Succès | `#18794E` | Ressource prête, opération terminée |
| Attention | `#A45A08` | Traitement en cours, action à vérifier |
| Erreur | `#B42332` | Échec avec action de reprise |
| Accent doux | `#EAF0FF` | Fond de sélection et mise en évidence légère |

## Typographie et mise en page

**[HYPOTHÈSE]** Utiliser une police sans empattement système (`Inter` si elle est déjà disponible, sinon `system-ui`). Cela évite de dépendre d’un téléchargement de police. Les titres sont sobres, avec une hiérarchie régulière : titre de page 28–32 px, titre de panneau 18–20 px, texte 14–16 px, aide au moins 13 px.

La zone de lecture principale reste centrée et limitée à environ 1200 px. Un menu latéral stable donne accès à l’accueil, aux ressources et à l’historique ; sur petit écran, il devient un menu compact. Les cartes ont un fond blanc, une bordure discrète et un rayon d’environ 12 px. Les espaces entre sections sont généreux afin de faciliter le balayage visuel.

## Boutons et contrôles

- **Principal** : fond bleu, texte blanc, verbe d’action (« Poser la question », « Ajouter le document »). Un seul bouton principal par zone.
- **Secondaire** : fond blanc, bordure grise, texte foncé (« Voir les ressources »).
- **Tertiaire** : lien ou bouton sans fond pour les actions peu fréquentes (« Annuler », « Effacer »).
- **Désactivé** : contraste atténué et raison expliquée à proximité si l’action attend une saisie.
- **Champ de recherche** : grande zone de saisie avec exemple utile et bouton explicite ; ne pas dépendre uniquement d’une icône.
- **Focus clavier** : contour bleu bien visible. Les contrôles sont utilisables au clavier et leurs libellés sont accessibles aux lecteurs d’écran.

## Composants principaux

| Composant | Contenu et comportement |
|---|---|
| Menu latéral | Nom du produit, liens « Accueil », « Ressources », « Historique », profil connecté. |
| Accueil | Salutation, recherche/entrée de question, raccourci d’ajout, ressources récentes et dernières conversations. |
| Recherche globale | Accepte une question en langage courant ; propose résultats documentaires et accès à l’assistant. |
| Carte ressource | Nom du fichier, type, date, état d’indexation et action pour ouvrir. |
| Liste de résultats | Titre de la ressource, extrait pertinent, type et action « Ouvrir ». |
| Conversation | Question et réponse clairement séparées ; sources affichées sous la réponse avec extrait lisible. |
| Ajout de document | Zone de dépôt et bouton de sélection ; indique `.txt`, `.md` et PDF texte, sans promettre la lecture de PDF scannés. |
| État de traitement | Libellé en texte (« En cours », « Prêt », « Échec »), explication et reprise possible si applicable. |
| Historique | Liste datée des conversations, titre compréhensible et reprise en un clic. |
| Message de retour | Confirmation ou erreur proche de l’action concernée ; fournit une prochaine étape. |

## Maquettes

Les pages HTML illustrent les écrans clés et sont des exemples statiques :

- [Accueil et tableau de bord](maquettes/accueil.html)
- [Assistant et réponse sourcée](maquettes/assistant.html)
- [Ajout et ressources](maquettes/ressources.html)
- [Création de compte](maquettes/inscription.html)
- [Connexion](maquettes/connexion.html)
- [Recherche et résultats](maquettes/recherche.html)
- [Détail d’une ressource et résumé](maquettes/detail-ressource.html)
- [Historique](maquettes/historique.html)
- [Récupération du mot de passe](maquettes/recuperation-mot-de-passe.html)
- [États vide, chargement, erreur et terminé](maquettes/etats.html)
