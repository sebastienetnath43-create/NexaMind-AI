---
id: 4
type: story
title: "Renommer une ressource"
parent: epic-ressources
covers: ["E02-REQ-05"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-RES-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/ressources.html", "docs/maquettes/detail-ressource.html", "docs/architecture-technique.md"]
after: [3]
refined: true
hitl: false
risk: low
---

# Renommer une ressource

## Description
En tant qu’utilisateur connecté, je veux renommer un document afin de reconnaître son contenu dans la liste.

## Requirements
- **E02-REQ-05:** WHEN une personne confirme un nouveau nom, le système shall afficher ce nom dans la liste et le détail.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Le nouveau nom apparaît dans la liste et le détail.
- Le contenu du document reste accessible après le renommage.
- Une saisie de nom invalide est expliquée et peut être corrigée.

Verify: renommer un document, vérifier son nouveau nom dans la liste et rouvrir son détail.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#ajouter-et-organiser-une-ressource`
- architecture — `docs/architecture-technique.md`, AD-1, AD-3


