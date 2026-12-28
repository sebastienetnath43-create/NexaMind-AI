---
id: 5
type: story
title: "Répondre avec les sources"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-05", "E04-REQ-06"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-3"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/assistant.html", "docs/architecture-technique.md"]
after: [4]
refined: true
hitl: false
risk: high
---

# Répondre avec les sources

## Description
En tant qu’utilisateur connecté, je veux poser une question sur les ressources afin d’obtenir une réponse liée à leur contenu.

## Requirements
- **E04-REQ-05:** WHEN des passages pertinents existent, le système shall demander à Gemini une réponse fondée sur ces passages.
- **E04-REQ-06:** WHEN une réponse est affichée, le système shall montrer le nom du document et l’extrait de chaque source utilisée.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Une question couverte reçoit une réponse liée au passage retrouvé.
- La réponse montre le nom du document et un extrait source.
- Ouvrir la source mène au document cité.

Verify: poser une question couverte par un document importé et ouvrir la source affichée.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#assistant—maquette-assistanthtml`
- architecture — `docs/architecture-technique.md`, AD-4, AD-5


