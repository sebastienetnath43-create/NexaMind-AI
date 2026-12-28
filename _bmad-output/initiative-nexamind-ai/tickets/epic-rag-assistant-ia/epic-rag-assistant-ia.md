---
type: epic
title: "RAG et assistant IA"
parent: initiative-nexamind-ai
covers: ["CAP-2", "CAP-3", "CAP-4", "CAP-5"]
okrs: ["OKR-1", "OKR-2"]
invariants: ["INV-1", "INV-3", "INV-4", "INV-5", "INV-RES-1"]
sources: ["_bmad-output/nexamind-ai/prd-nexamind-ai.md", "docs/EXPERIENCE.md", "docs/DESIGN.md", "docs/architecture-technique.md"]
after: ["epic-historique-standard"]
refined: true
risk: high
---

# E04 — RAG et assistant IA

## Description
Les ressources sont préparées en passages indexés ; l’application retrouve les passages utiles avant de répondre, citer les sources ou résumer un document.

## Outcome
Les utilisateurs obtiennent des réponses documentaires vérifiables et l’assistant signale les informations absentes.

## Invariants
- **INV-1 — Accès protégé :** Le système shall refuser les fonctions et contenus internes aux personnes sans session valide.
- **INV-3 — Réponses sourcées :** Quand l’assistant répond à une question documentaire, le système shall afficher les sources utilisées.
- **INV-4 — Pas de réponse sans preuve :** IF aucun passage pertinent n’existe, THEN l’assistant shall signaler l’information absente et éviter de présenter une supposition comme un fait.
- **INV-5 — Historique privé :** Chaque compte shall consulter uniquement ses recherches et conversations.
- **INV-RES-1 — Ressources de démonstration :** Toute personne connectée shall pouvoir consulter et gérer les ressources communes du MVP.

## Requirements
- **E04-REQ-01 :** WHEN un fichier accepté est ajouté, le système shall extraire son texte et afficher l’état de préparation.
- **E04-REQ-02 :** WHEN un document est préparé, le système shall le découper en passages ordonnés et enregistrer leurs vecteurs.
- **E04-REQ-03 :** WHEN une personne cherche par question, le système shall retrouver les passages proches par le sens et leur ressource.
- **E04-REQ-04 :** IF aucun passage n’atteint le seuil de pertinence, THEN le système shall ne transmettre aucun contexte vide à Gemini.
- **E04-REQ-05 :** WHEN une question a des passages pertinents, le système shall demander une réponse fondée sur ces passages.
- **E04-REQ-06 :** WHEN le système affiche une réponse, il shall afficher le nom du document et l’extrait de chaque source utilisée.
- **E04-REQ-07 :** WHEN une conversation reçoit un échange, le système shall enregistrer ses messages et sources pour son propriétaire.
- **E04-REQ-08 :** WHEN une personne demande le résumé d’une ressource, le système shall résumer uniquement cette ressource.
- **E04-REQ-09 :** IF les ressources ne contiennent pas la réponse, THEN le système shall signaler explicitement l’absence d’information.
- **E04-REQ-10 :** IF Gemini échoue ou atteint sa limite, THEN le système shall conserver la saisie et proposer de réessayer sans doublon.
- **E04-REQ-11 (OKR-1) :** WHEN le jeu figé de 10 questions avec réponse est exécuté, le système shall fournir un passage pertinent pour au moins 7 réponses.
- **E04-REQ-12 (OKR-1) :** WHEN le jeu figé de 5 questions sans réponse est exécuté, le système shall refuser d’inventer pour au moins 4 questions.
- **E04-REQ-13 (OKR-2) :** WHEN cinq conversations sont rechargées, le système shall rendre leurs échanges consultables à leur propriétaire.
- **E04-REQ-14 :** WHEN une personne lance une recherche IA, le système shall combiner les correspondances par mots et par sens, puis afficher les ressources pertinentes sans doublon.

## Story Coverage Matrix
| Story | Slice | Requirements Covered | Binding Invariants | OKRs Moved |
|---|---|---|---|---|
| E04-S1 | Préparer le texte | 01 | INV-1 | OKR-2 |
| E04-S2 | Découper en passages | 02 | INV-1 | OKR-1 |
| E04-S11 | Indexer les passages | 02 | INV-1, INV-RES-1 | OKR-1 |
| E04-S3 | Recherche par sens | 03 | INV-1 | OKR-1 |
| E04-S12 | Recherche hybride | 14 | INV-1, INV-RES-1 | OKR-1 |
| E04-S4 | Filtrer la pertinence | 04 | INV-1, INV-4 | OKR-1 |
| E04-S5 | Réponse et sources | 05–06 | INV-1, INV-3 | OKR-1 |
| E04-S6 | Historique de conversation | 07, 13 | INV-1, INV-5 | OKR-2 |
| E04-S7 | Résumé de ressource | 08 | INV-1, INV-3 | OKR-1 |
| E04-S8 | Information absente | 09 | INV-1, INV-4 | OKR-1 |
| E04-S9 | Panne et reprise | 10 | INV-1, INV-4 | OKR-2 |
| E04-S10 | Jeu de qualité | 11–12 | INV-3, INV-4 | OKR-1 |

## Done when
- Les documents prêts ont des passages indexés et retrouvables par leur sens.
- Les réponses montrent les sources ; l’absence de preuve et les pannes ne produisent pas de fait inventé.
- Le jeu d’essai atteint au minimum 7/10 réponses appuyées et 4/5 refus corrects.
- Les conversations restent consultables après rechargement et restent privées.

## Boundaries
- Non-goal : agent généraliste, action sur des services externes, OCR, indexation des résumés.
- Les paramètres du modèle Gemini, limites d’import et de contexte, taille et chevauchement des passages, nombre de résultats et seuil de pertinence sont à valider avant le sprint IA.
- Le jeu d’évaluation de 10 questions avec preuve et 5 questions sans réponse est à fournir et valider avant E04-S10.

## References
- prd — `_bmad-output/nexamind-ai/prd-nexamind-ai.md`, CAP-2, CAP-3, CAP-4, CAP-5
- ux — `docs/DESIGN.md`, `docs/EXPERIENCE.md#parcours-clés`, `docs/EXPERIENCE.md#écrans-et-contenu`
- architecture — `docs/architecture-technique.md`, AD-2, AD-4, AD-6, AD-7
