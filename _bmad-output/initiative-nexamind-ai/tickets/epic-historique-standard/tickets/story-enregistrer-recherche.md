---
id: 1
type: story
title: "Enregistrer une recherche"
parent: epic-historique-standard
covers: ["E05-REQ-01", "E05-REQ-05"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-5"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/historique.html", "docs/architecture-technique.md"]
after: ["epic-recherche-standard"]
refined: true
hitl: false
risk: medium
---

# Enregistrer une recherche

## Description
En tant qu’utilisateur connecté, je veux retrouver une recherche que j’ai faite afin de ne pas perdre mon travail.

## Requirements
- **E05-REQ-01:** WHEN une recherche se termine, le système shall enregistrer sa requête, sa date et ses résultats.
- **E05-REQ-05 (OKR-2):** WHEN une personne recharge l’historique, le système shall garder ses recherches enregistrées.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Une recherche terminée apparaît dans l’historique avec sa date.
- Recharger l’application ne retire pas la recherche.
- Un autre compte ne peut pas consulter cette recherche.

Verify: lancer une recherche, recharger l’application et vérifier l’historique depuis deux comptes.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#historique`
- architecture — `docs/architecture-technique.md`, AD-3


