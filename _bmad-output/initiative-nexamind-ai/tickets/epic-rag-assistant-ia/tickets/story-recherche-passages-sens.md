---
id: 3
type: story
title: "Rechercher les passages par sens"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-03"]
okrs: ["OKR-1"]
invariants: ["INV-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/recherche.html", "docs/architecture-technique.md"]
after: [11]
refined: true
hitl: false
risk: high
---

# Rechercher les passages par sens

## Description
En tant qu’utilisateur connecté, je veux chercher avec une question formulée librement afin de retrouver les passages qui parlent du sujet.

## Requirements
- **E04-REQ-03:** WHEN une question est soumise, le système shall retrouver les passages proches par le sens et leur ressource.
- **E04-REQ-03:** IF une ressource n’est pas prête, THEN le système shall exclure ses passages des résultats.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Une question reformulée retrouve un passage qui ne répète pas exactement ses mots.
- Chaque résultat montre le document auquel appartient le passage.
- Un document non prêt n’est pas proposé.

Verify: poser une question reformulée et vérifier le passage et le document associé.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#recherche-documentaire-et-résultats`
- architecture — `docs/architecture-technique.md`, AD-2, AD-7


