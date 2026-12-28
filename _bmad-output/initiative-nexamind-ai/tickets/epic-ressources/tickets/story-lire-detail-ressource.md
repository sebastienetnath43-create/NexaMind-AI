---
id: 3
type: story
title: "Lire le détail d’une ressource"
parent: epic-ressources
covers: ["E02-REQ-04", "E02-REQ-06"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-RES-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/detail-ressource.html", "docs/architecture-technique.md"]
after: [2]
refined: true
hitl: false
risk: low
---

# Lire le détail d’une ressource

## Description
En tant qu’utilisateur connecté, je veux lire le contenu d’un document afin de vérifier ce que j’ai ajouté.

## Requirements
- **E02-REQ-04:** WHEN une personne ouvre une ressource, le système shall afficher son nom et son contenu.
- **E02-REQ-04:** IF le document n’est pas prêt, THEN le système shall montrer son état et expliquer sa disponibilité.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Le détail montre le bon nom et le contenu du document.
- Un document en cours ou en échec affiche un état distinct.
- Le bouton de retour ouvre la liste des ressources.

Verify: ouvrir un document prêt, un document en cours et retourner à la liste.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#ressources—maquette-ressources-html`
- architecture — `docs/architecture-technique.md`, AD-1, AD-3


