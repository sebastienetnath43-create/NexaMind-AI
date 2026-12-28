---
id: 6
type: story
title: "Reprendre une conversation"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-07", "E04-REQ-13"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-5"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/historique.html", "docs/maquettes/assistant.html", "docs/architecture-technique.md"]
after: [5]
refined: true
hitl: false
risk: medium
---

# Reprendre une conversation

## Description
En tant qu’utilisateur connecté, je veux retrouver une conversation après rechargement afin de reprendre mon échange.

## Requirements
- **E04-REQ-07:** WHEN un échange est envoyé ou reçu, le système shall enregistrer message, date et sources pour le propriétaire.
- **E04-REQ-13 (OKR-2):** WHEN une conversation est rechargée, le système shall afficher les échanges enregistrés au compte propriétaire.
- **E04-REQ-13 (OKR-2):** IF une autre personne ouvre la conversation, THEN le système shall refuser son accès.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Cinq conversations conservent questions, réponses et sources après rechargement.
- Une personne connectée peut rouvrir sa conversation depuis l’historique.
- Un autre compte ne peut pas ouvrir cette conversation.

Verify: créer une conversation, recharger, la reprendre puis vérifier l’accès avec un autre compte.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#historique`, `docs/EXPERIENCE.md#assistant—maquette-assistanthtml`
- architecture — `docs/architecture-technique.md`, AD-3, AD-5


