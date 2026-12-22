---
title: "PRD — NexaMind AI (MVP)"
template: prd
label: "Initiative PRD"
version: 1.5.0
agents: [bmad-agent-pm]
sources:
  - "../../docs/note-de-cadrage.md"
  - "C:/Users/sebas/.codex/attachments/63a39a5d-5fd8-4565-8ce0-1fe882060e8d/Texte collé.txt"
status: final
created: "2026-12-22"
updated: "2026-12-22"
mode: freeform
---

# PRD — NexaMind AI (MVP)

## Table of Contents

- [Problème et utilisateurs](#probleme-et-utilisateurs)
- [Objectifs et résultats clés](#objectifs-et-resultats-cles)
- [Périmètre et exclusions](#perimetre-et-exclusions)
- [Règles à respecter](#regles-a-respecter)
- [Termes communs et systèmes liés](#termes-communs-et-systemes-lies)
- [Parcours utilisateurs](#parcours-utilisateurs)
- [Matrice des capacités](#matrice-des-capacites)
- [Découpage en grandes étapes](#decoupage-en-grandes-etapes)
- [Décisions à prendre et risques](#decisions-a-prendre-et-risques)

## Problème et utilisateurs

**Lecture et sources :** ce PRD s’adresse à la personne qui valide le MVP et aux personnes qui le construiront. Il s’appuie sur le challenge fourni dans la conversation et sur la [note de cadrage](../../docs/note-de-cadrage.md).

**Problème confirmé par le challenge et la note :** NexaWorks possède des connaissances dispersées dans des documents, notes, FAQ, procédures, fiches projets et historiques. Les collaborateurs perdent du temps à chercher l’information, les réponses manquent d’homogénéité et les nouvelles recrues apprennent lentement.

**Produit :** NexaMind AI est une application web sécurisée qui centralise des ressources, permet de les rechercher et propose un assistant qui s’appuie sur ces ressources. Le RAG (génération augmentée par récupération) recherche d’abord des passages pertinents, puis les fournit à l’IA pour construire une réponse liée aux documents. Le MVP (produit minimum viable) est la première version qui montre les fonctions essentielles.

**Utilisateurs directs — hypothèse :** les collaborateurs et nouvelles recrues de NexaWorks utilisent le MVP. Les indépendants, petites entreprises et équipes projet accompagnés par NexaWorks sont des bénéficiaires indirects ; le challenge ne demande pas explicitement qu’ils aient un compte.

**Gestion des contenus — hypothèse :** le MVP utilise un espace commun et tout utilisateur connecté peut ajouter, organiser et consulter les ressources. Le challenge demande à chaque utilisateur de gérer son espace ou ses contenus ; il ne précise pas le partage ni les rôles. La note propose aussi un espace commun de démonstration ou des contenus propres à chaque utilisateur. Ce choix reste donc à confirmer.

## Objectifs et résultats clés

Un OKR associe un objectif à des résultats mesurables. Les seuils ci-dessous sont des **propositions de mesure**, pas des exigences chiffrées du challenge. « Acceptable » est le minimum pour présenter le MVP ; « Cible » est le résultat visé ; « Excellent » est une ambition ultérieure. Les mesures se font sur un jeu de démonstration préparé avant la revue.

### OKR-1 — Retrouver une réponse utile dans les connaissances disponibles

| Mesure | Situation actuelle | Acceptable | Cible | Excellent | Mesure et lecture | Épics |
|---|---|---:|---:|---:|---|---|
| Questions de test dont la réponse est appuyée par un passage pertinent | Inconnue | 7/10 | 9/10 | 10/10 | Jeu de 10 questions préparé à la revue MVP ; comparer chaque réponse au document source | E03, E04 |
| Questions sans réponse dans les ressources correctement signalées comme non couvertes | Inconnue | 4/5 | 5/5 | 5/5 | Jeu de 5 questions sans réponse présente ; vérifier qu’aucun fait n’est inventé | E04 |

### OKR-2 — Rendre les ressources et l’historique utilisables après connexion

| Mesure | Situation actuelle | Acceptable | Cible | Excellent | Mesure et lecture | Épics |
|---|---|---:|---:|---:|---|---|
| Parcours de démonstration terminés sans erreur bloquante | Inconnue | 4/5 | 5/5 | 5/5 | Faire les parcours connexion, ajout, recherche, question et retour à l’historique ; relever les blocages | E01–E05 |
| Échanges toujours consultables après rechargement | Inconnue | 4/5 | 5/5 | 5/5 | Créer cinq échanges, recharger la page et vérifier leur présence | E05 |

**Contre-mesure :** pour OKR-1, vérifier aussi que les sources affichées justifient les réponses. L’affichage des sources et le refus d’inventer sont des propositions de la note, pas des exigences explicites du challenge.

## Périmètre et exclusions

### Dans le MVP

- Création de compte, connexion et accès protégé. **Source : challenge et note.**
- Tableau de bord qui donne accès aux fonctions principales. **Source : challenge et note.**
- Ajout, organisation et consultation de contenus. **Source : challenge et note.** Les formats exacts sont à décider ; voir OQ-1.
- Recherche dans les ressources disponibles. **Source : challenge et note.**
- Assistant conversationnel relié aux contenus par RAG. **Source : challenge et note.**
- Traitement de connaissances : ingestion, découpage, indexation vectorielle, recherche sémantique, ajout de contexte et génération. **Source : challenge et note.**
- Historique des échanges ou recherches. **Source : challenge et note.**
- Au moins une valeur IA : questions-réponses documentaires par l’assistant. **Source : challenge et note.** Le résumé automatique est proposé en complément, sous réserve de validation.
- Expérience web moderne, fluide et sécurisée. **Source : challenge et note**, sans seuil de performance précisé.

### Critères fonctionnels observables

Les parcours ci-dessous traduisent les fonctions du challenge en vérifications de démonstration. La mention des sources affichées et du refus de répondre sans preuve vient de la note comme hypothèse produit.

- **Compte et tableau de bord — challenge :** créer un compte, se connecter et ouvrir le tableau de bord sans erreur bloquante.
- **Gestion des contenus — challenge :** ajouter une ressource, la retrouver dans l’espace, l’ouvrir et l’organiser.
- **Indexation RAG — challenge :** après ajout, vérifier qu’au moins un passage de la ressource apparaît dans la recherche sémantique.
- **Recherche — challenge :** lancer une recherche test et obtenir une ressource pertinente parmi les résultats.
- **Assistant — challenge :** poser une question répondue par une ressource importée et vérifier que la réponse reprend son contenu. **Hypothèse de la note :** afficher la source et signaler explicitement l’absence d’information pour une question sans réponse.
- **Historique — challenge :** créer un échange, recharger la page et vérifier qu’il reste consultable.

### À reporter en V2

- Connexion et synchronisation avec Drive, Notion, Slack, courriel ou CRM. **Hypothèse de découpage de la note.** À reprendre si l’import manuel ne suffit pas à démontrer l’usage.
- Rôles d’équipe détaillés, SSO d’entreprise et permissions fines. **Hypothèse de découpage de la note.** À reprendre si le partage commun pose un problème de confidentialité.
- Agents capables d’effectuer des actions externes, édition collaborative en temps réel, OCR complexe, audio ou vidéo et tableaux de suivi avancés. **Hypothèse de découpage de la note.**

### Hors objectif de ce PRD

- Choix final de fournisseur IA, schéma de base de données, contrats d’API, maquettes d’écrans et exigences détaillées par fonctionnalité. Ces décisions appartiennent aux documents de conception et aux PRD d’épic.
- Construire un assistant généraliste qui répond sans lien avec les ressources de NexaWorks.

## Règles à respecter

- **INV-1 — Accès protégé :** Le système doit protéger les fonctions et contenus du MVP contre les utilisateurs non authentifiés.
- **INV-2 — Séparation des espaces :** Si les contenus sont privés par utilisateur, le système doit bloquer leur consultation par les autres utilisateurs. **Hypothèse conditionnelle ; à confirmer selon le choix espace commun ou privé.**
- **INV-3 — Réponse liée aux sources :** Quand l’assistant répond à une question documentaire, le système doit afficher les sources trouvées. **Hypothèse issue de la note, non explicitement exigée par le challenge.**
- **INV-4 — Absence de preuve :** Si la recherche ne trouve aucun contenu pertinent, l’assistant doit signaler que l’information manque aux ressources. **Hypothèse issue de la note, non explicitement exigée par le challenge.**
- **INV-5 — Persistance de l’historique :** Quand un utilisateur revient dans l’application, le système doit rendre consultables ses échanges enregistrés.

## Termes communs et systèmes liés

| Terme | Sens dans ce PRD | États majeurs | Système qui conserve la référence |
|---|---|---|---|
| Utilisateur | Personne avec un compte NexaMind AI | inscrit, connecté | Service d’authentification **(à confirmer)** |
| Espace | Ensemble de ressources visibles par un utilisateur ou un groupe | actif | Application / base de données **(à confirmer)** |
| Ressource | Document ou contenu ajouté à l’espace | ajoutée, indexée, indisponible | Stockage applicatif **(à confirmer)** |
| Passage | Partie d’une ressource utilisée pour la recherche | découpé, indexé | Index de recherche vectorielle **(à confirmer)** |
| Question | Demande envoyée à l’assistant | soumise, traitée | Historique applicatif **(à confirmer)** |
| Réponse | Résultat textuel produit depuis les passages trouvés | générée, sans source trouvée | Historique applicatif **(à confirmer)** |
| Source | Ressource et passage reliés à une réponse | trouvée, affichée | Référence à la ressource et au passage **(à confirmer)** |

**Systèmes externes :** le challenge impose une IA et une base vectorielle, sans nommer de fournisseur. La stack existante contient Next.js et Supabase ; son emploi comme authentification et stockage est une hypothèse de continuité, pas une exigence de ce challenge.

## Parcours utilisateurs

Les parcours suivants sont **reconstruits à partir des fonctions listées dans le challenge** ; l’ordre exact n’est pas décrit par la source.

- **UJ-1 — Collaborateur, trouver une procédure :** l’utilisateur se connecte, ouvre le tableau de bord, recherche une ressource ou pose une question, puis consulte le résultat. Afficher la source est une hypothèse tirée de la note.
- **UJ-2 — Utilisateur, ajouter une ressource :** l’utilisateur connecté ajoute un document, l’organise, puis le système le découpe et l’indexe pour la recherche et le RAG. Le challenge ne définit pas de rôle de référent.
- **UJ-3 — Nouvelle recrue, reprendre une question :** l’utilisateur pose des questions liées aux ressources puis consulte l’historique après une nouvelle visite.

## Matrice des capacités

| ID | Capacité | Épics responsables | Objectifs concernés |
|---|---|---|---|
| CAP-1 | Accès utilisateur et tableau de bord | E01 | OKR-2 |
| CAP-2 | Gestion des ressources et indexation | E02 | OKR-1, OKR-2 |
| CAP-3 | Recherche dans les ressources | E03 | OKR-1 |
| CAP-4 | Questions-réponses RAG avec sources | E04 | OKR-1, OKR-2 |
| CAP-5 | Historique des échanges | E05 | OKR-2 |

## Découpage en grandes étapes
Une épic est un groupe cohérent de fonctionnalités qui produit un résultat vérifiable.

### E01: Accès et espace de travail

CAP-1. Permet à un utilisateur de créer un compte, se connecter et atteindre le tableau de bord. Résultat vérifiable : une session valide donne accès au tableau de bord. Contribue à OKR-2. Dépend des choix d’authentification.

### E02: Ressources et indexation

CAP-2. Permet à l’utilisateur d’ajouter, organiser et consulter des contenus, puis les rend disponibles à la recherche sémantique. Résultat vérifiable : un contenu ajouté apparaît dans l’espace et ses passages sont interrogeables. Contribue à OKR-1 et OKR-2. Dépend du format retenu (OQ-1).

### E03: Recherche documentaire

CAP-3. Permet de retrouver des ressources à partir d’une recherche textuelle ou sémantique. Résultat vérifiable : une question de test renvoie une ressource pertinente. Contribue à OKR-1. Dépend de E02.

### E04: Assistant documentaire

CAP-4. Produit une réponse contextualisée à partir des ressources et expose les sources trouvées. Résultat vérifiable : la réponse correspond à un passage fourni, ou indique l’absence d’information. Contribue à OKR-1 et OKR-2. Dépend de E02 et E03.

### E05: Historique

CAP-5. Enregistre et rend consultables les recherches ou échanges antérieurs. Résultat vérifiable : un échange reste visible après rechargement. Contribue à OKR-2. Dépend de E01 et E04.

**Première épic proposée : E02**, car l’assistant et la recherche n’ont de valeur que si un contenu peut être ajouté et indexé. **Hypothèse de séquencement.** À valider avant le découpage en tickets.

## Décisions à prendre et risques

| ID | Décision / question | Responsable proposé | Quand la trancher |
|---|---|---|---|
| OQ-1 | Quels formats de document accepter au MVP ? Défaut proposé : texte brut, Markdown et PDF texte, sans OCR. | Produit / E02 | Avant la conception de l’ingestion |
| OQ-2 | Espace commun ou contenus privés par utilisateur ? Défaut proposé : espace commun de démonstration. | Produit / E01 | Avant la conception des règles d’accès |
| OQ-3 | Quel rôle peut ajouter, modifier ou supprimer les ressources ? Défaut proposé : tout utilisateur connecté, sans rôles distincts. | Produit / E02 | Avant la conception de la gestion des contenus |
| OQ-4 | Quelle action IA complémentaire au Q&A ? Défaut proposé : résumé automatique d’une ressource. | Produit / E04 | Avant la conception de l’assistant |
| OQ-5 | Quels seuils de réussite retenir pour la revue ? Les valeurs des OKRs de ce document sont des propositions. | Produit / revue MVP | Avant de préparer les tests de démonstration |

**Hypothèses principales à confirmer avant la conception détaillée :** les utilisateurs directs sont internes ; les ressources sont dans un espace partagé ; tous les utilisateurs peuvent gérer les ressources ; les formats d’entrée sont limités au texte, au Markdown et au PDF texte ; le résumé automatique complète le Q&A ; les citations et le refus sans preuve sont retenus comme règles produit ; les seuils OKR sont adaptés à la revue.

**Risques à surveiller :**

- Des contenus de démonstration trop courts ou imprécis peuvent donner une impression trompeuse de qualité RAG. Préparer des questions dont les réponses existent et des questions dont les réponses sont absentes.
- Le partage de toutes les ressources peut exposer des informations à une mauvaise audience. Confirmer le modèle commun ou privé avant l’implémentation des accès.
- Des formats trop nombreux peuvent fragiliser l’import et l’indexation du MVP. Limiter les formats jusqu’à validation de OQ-1.
- Le challenge évalue aussi la démarche de Vibe Coding et la qualité des itérations. Garder une trace séparée des prompts, corrections et validations pendant la réalisation ; ces éléments ne sont pas une fonction de l’application.
