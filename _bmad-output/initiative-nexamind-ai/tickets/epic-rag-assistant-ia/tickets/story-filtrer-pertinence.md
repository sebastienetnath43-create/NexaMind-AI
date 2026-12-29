---
id: 4
type: story
title: "Filtrer les passages peu pertinents"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-04"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-4"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/architecture-technique.md"]
after: [12]
refined: true
hitl: false
risk: high
---

# Filtrer les passages peu pertinents

## Description
En tant qu’utilisateur connecté, je veux que les passages éloignés soient écartés afin d’éviter des résultats trompeurs.

## Requirements
- **E04-REQ-04:** WHEN les passages sont classés, le système shall retirer ceux sous le seuil de pertinence configuré.
- **E04-REQ-04:** IF aucun passage ne dépasse le seuil, THEN le système shall retourner un résultat vide.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Les passages les plus proches apparaissent en premier.
- Une requête volontairement hors sujet ne renvoie aucun résultat.
- L’écran explique qu’aucun passage pertinent n’a été trouvé.

Verify: poser une question couverte par un document, puis une requête volontairement hors sujet et comparer les résultats.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#recherche-documentaire-et-résultats`
- architecture — `docs/architecture-technique.md`, AD-4, AD-7


