---
id: 9
type: story
title: "Reprendre après une panne IA"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-10"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-4"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/etats.html", "docs/architecture-technique.md"]
after: [5, 7]
refined: true
hitl: false
risk: medium
---

# Reprendre après une panne IA

## Description
En tant qu’utilisateur connecté, je veux comprendre un échec temporaire et réessayer afin de ne pas perdre ma question.

## Requirements
- **E04-REQ-10:** IF Gemini est indisponible ou son quota est atteint, THEN le système shall afficher une erreur temporaire compréhensible.
- **E04-REQ-10:** WHEN la personne réessaie, le système shall garder la question et éviter de créer un échange en double.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Une erreur temporaire propose de réessayer avec un message simple.
- La question reste visible après l’erreur.
- Une nouvelle tentative ne crée pas deux échanges identiques.

Verify: provoquer une panne, vérifier la question conservée, puis réessayer.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#états-communs`
- architecture — `docs/architecture-technique.md`, AD-5, AD-6


