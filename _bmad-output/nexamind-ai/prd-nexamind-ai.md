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

**Décisions confirmées :** chaque compte dispose d’un espace privé, créé à l’inscription (décision du demandeur du 2026-12-29, qui remplace l’espace commun de démonstration). L’utilisateur ajoute, organise et consulte ses propres ressources, sans rôle dédié. Avant tout usage multi-équipes, l’équipe doit effectuer une revue d’isolation des données.

## Objectifs et résultats clés

Un OKR associe un objectif à des résultats mesurables. Le challenge ne fixe pas de seuils ; tu as validé ceux proposés ici. Le niveau « Acceptable » est le plancher requis pour la revue. Le niveau « Cible » est le résultat visé. Le niveau « Excellent » est une ambition ultérieure. Les résultats RAG se mesurent sur un jeu figé de 10 questions avec réponse présente et 5 questions sans réponse.

### OKR-1 — Retrouver une réponse utile dans les connaissances disponibles

| Mesure | Situation actuelle | Acceptable | Cible | Excellent | Mesure et lecture | Épics |
|---|---|---:|---:|---:|---|---|
| Questions avec réponse présente dont la réponse est appuyée par un passage pertinent | Inconnue | 7/10 | 9/10 | 10/10 | Jeu de test figé de 10 questions avec réponse présente ; comparer chaque réponse au document source | E03, E04 |
| Questions sans réponse dans les ressources correctement signalées comme non couvertes | Inconnue | 4/5 | 5/5 | 5/5 | Jeu de test figé de 5 questions sans réponse présente ; vérifier qu’aucun fait n’est inventé | E04 |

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
- Ajout, organisation et consultation de contenus `.txt`, `.md` et PDF texte. Le MVP ne traite pas les PDF scannés par OCR. **Formats confirmés par le demandeur ; capacités de gestion issues du challenge et de la note.**
- Recherche dans les ressources disponibles. **Source : challenge et note.**
- Assistant conversationnel relié aux contenus par RAG. **Source : challenge et note.**
- Traitement de connaissances : ingestion, découpage, indexation vectorielle, recherche sémantique, ajout de contexte et génération. **Source : challenge et note.**
- Historique des échanges ou recherches. **Source : challenge et note.**
- Questions-réponses documentaires et résumé automatique de contenu. Le Q&A satisfait la demande d’au moins une fonction IA à forte valeur ; le résumé est un complément confirmé par le demandeur. **Source du Q&A : challenge et note ; résumé : décision du demandeur.**
- Expérience web moderne, fluide et sécurisée. **Source : challenge et note**, sans seuil de performance précisé.

### Critères fonctionnels observables

Les parcours ci-dessous traduisent les fonctions du challenge en vérifications de démonstration. La mention des sources affichées et du refus de répondre sans preuve vient de la note comme hypothèse produit.

- **Compte et tableau de bord — challenge :** créer un compte, se connecter et ouvrir le tableau de bord sans erreur bloquante.
- **Gestion des contenus — challenge :** ajouter une ressource `.txt`, `.md` ou PDF texte, la retrouver dans l’espace, l’ouvrir et l’organiser. Les PDF scannés sont hors format.
- **Indexation RAG — challenge :** après ajout, vérifier qu’au moins un passage de la ressource apparaît dans la recherche sémantique.
- **Recherche — challenge :** lancer une recherche test et obtenir une ressource pertinente parmi les résultats.
- **Assistant — challenge :** poser une question répondue par une ressource importée et vérifier que la réponse reprend son contenu. **Hypothèse de la note :** afficher la source et signaler explicitement l’absence d’information pour une question sans réponse.
- **Résumé — décision confirmée :** demander le résumé d’une ressource importée et vérifier que les idées principales correspondent à cette ressource.
- **Historique — challenge :** créer un échange, recharger la page et vérifier qu’il reste consultable.

### À reporter en V2

- Connexion et synchronisation avec Drive, Notion, Slack, courriel ou CRM. **Hypothèse de découpage de la note.** À reprendre si l’import manuel ne suffit pas à démontrer l’usage.
- Rôles d’équipe détaillés, SSO d’entreprise et permissions fines. **Hypothèse de découpage de la note.** À reprendre si un partage entre membres d’une équipe devient nécessaire.
- Agents capables d’effectuer des actions externes, édition collaborative en temps réel, OCR complexe, audio ou vidéo et tableaux de suivi avancés. **Hypothèse de découpage de la note.**

### Hors objectif de ce PRD

- Choix final de fournisseur IA, schéma de base de données, contrats d’API, maquettes d’écrans et exigences détaillées par fonctionnalité. Ces décisions appartiennent aux documents de conception et aux PRD d’épic.
- Construire un assistant généraliste qui répond sans lien avec les ressources de NexaWorks.

**Documents UX associés au PRD :** [expérience et parcours](../../docs/EXPERIENCE.md), [principes visuels](../../docs/DESIGN.md) et [maquettes HTML](../../docs/maquettes/accueil.html) (avec les autres écrans liés depuis ces documents). Ils détaillent la présentation des fonctions du MVP sans modifier leur périmètre.

## Règles à respecter

- **INV-1 — Accès protégé :** Le système doit protéger les fonctions et contenus du MVP contre les utilisateurs non authentifiés.
- **INV-2 — Isolation avant multi-équipes :** Avant tout usage multi-équipes, l’équipe doit vérifier que les utilisateurs d’une équipe ne peuvent pas accéder aux contenus d’une autre équipe.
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
| CAP-4 | Questions-réponses RAG et résumé automatique | E04 | OKR-1, OKR-2 |
| CAP-5 | Historique des échanges | E05 | OKR-2 |

## Découpage en grandes étapes
Une épic est un groupe cohérent de fonctionnalités qui produit un résultat vérifiable.

### E01: Accès et espace de travail

CAP-1. Permet à un utilisateur de créer un compte, se connecter et atteindre le tableau de bord. Résultat vérifiable : une session valide donne accès au tableau de bord. Contribue à OKR-2. Dépend des choix d’authentification.

### E02: Ressources et indexation

CAP-2. Permet à l’utilisateur d’ajouter, organiser et consulter des fichiers `.txt`, `.md` et PDF texte, puis les rend disponibles à la recherche sémantique. Résultat vérifiable : un fichier ajouté apparaît dans l’espace et ses passages sont interrogeables. Contribue à OKR-1 et OKR-2.

### E03: Recherche documentaire

CAP-3. Permet de retrouver des ressources à partir d’une recherche textuelle ou sémantique. Résultat vérifiable : une question de test renvoie une ressource pertinente. Contribue à OKR-1. Dépend de E02.

### E04: Assistant documentaire

CAP-4. Produit des réponses contextualisées et résume les ressources importées. Résultat vérifiable : les réponses correspondent aux passages récupérés et le résumé reprend les idées principales du document. Contribue à OKR-1 et OKR-2. Dépend de E02 et E03.

### E05: Historique

CAP-5. Enregistre et rend consultables les recherches ou échanges antérieurs. Résultat vérifiable : un échange reste visible après rechargement. Contribue à OKR-2. Dépend de E01 et E04.

**Première épic proposée : E02**, car l’assistant et la recherche n’ont de valeur que si un contenu peut être ajouté et indexé. **Hypothèse de séquencement.** À valider avant le découpage en tickets.

## Décisions à prendre et risques

| ID | Décision / question | Responsable proposé | Quand la trancher |
|---|---|---|---|
| OQ-6 | Utilisateurs directs : collaborateurs et nouvelles recrues de NexaWorks. Les clients accompagnés sont des bénéficiaires indirects et ne sont pas inclus dans les comptes du MVP. Décision confirmée par le demandeur pendant la validation UX. | Produit / demandeur | Résolue le 2026-12-23 |

**Décisions confirmées par le demandeur :** formats `.txt`, `.md` et PDF texte sans OCR ; espace privé par compte (2026-12-29) ; gestion par le propriétaire, sans rôles dédiés ; résumé automatique ; seuils OKR avec plancher « Acceptable » et cible sur le jeu figé de 10 questions avec réponse présente et 5 sans réponse. La revue d’isolation précède tout usage multi-équipes.

**Risques à surveiller :**

- Des contenus de démonstration trop courts ou imprécis peuvent donner une impression trompeuse de qualité RAG. Préparer des questions dont les réponses existent et des questions dont les réponses sont absentes.
- L’isolation est faite par compte. Un usage multi-équipes doit attendre la revue d’isolation définie par INV-2.
- L’import doit accepter uniquement `.txt`, `.md` et PDF texte au MVP ; exclure les PDF scannés et l’OCR.
- Le challenge évalue aussi la démarche de Vibe Coding et la qualité des itérations. Garder une trace séparée des prompts, corrections et validations pendant la réalisation ; ces éléments ne sont pas une fonction de l’application.
