---
id: 11
type: story
title: "Indexer les passages"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-02"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-RES-1"]
context: ["docs/architecture-technique.md"]
after: [2]
refined: true
hitl: false
risk: high
---

# Indexer les passages

## Description
En tant qu’utilisateur connecté, je veux que les passages soient indexés afin qu’ils puissent être retrouvés par leur sens.

## Requirements
- **E04-REQ-02:** WHEN les passages sont découpés, le système shall enregistrer un vecteur de recherche pour chacun.
- **E04-REQ-02:** IF l’indexation échoue, THEN le système shall montrer un état d’échec et permettre de retraiter sans créer de doublons.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Un passage indexé peut être retrouvé par la recherche sémantique.
- Le document devient prêt après l’indexation complète.
- Un échec est visible et une relance ne crée pas de doublons.

Verify: indexer un document, rechercher un de ses passages, puis relancer le traitement.

## References
- architecture — `docs/architecture-technique.md`, AD-2, AD-4, AD-6


