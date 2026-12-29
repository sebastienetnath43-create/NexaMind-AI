---
id: 2
type: story
title: "Parcourir les ressources"
parent: epic-ressources
covers: ["E02-REQ-03"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-RES-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/ressources.html", "docs/architecture-technique.md"]
after: [1]
refined: true
hitl: false
risk: low
---

# Parcourir les ressources

## Description
En tant qu’utilisateur connecté, je veux voir mes ressources dans une liste afin de choisir un document.

## Requirements
- **E02-REQ-03:** WHEN une personne ouvre les ressources, le système shall montrer nom, type, date d’ajout et état.
- **E02-REQ-03:** IF aucune ressource n’existe, THEN le système shall expliquer comment en ajouter une.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Chaque ligne montre nom, type, date et état.
- L’écran vide propose une action d’ajout.
- Ouvrir une ligne mène au document choisi.

Verify: ouvrir la liste vide, ajouter un document et ouvrir sa ligne.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#ressources—maquette-ressources-html`
- architecture — `docs/architecture-technique.md`, AD-1, AD-3


