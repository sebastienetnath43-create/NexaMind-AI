---
id: 8
type: story
title: "Mettre à jour un document"
parent: epic-ressources
covers: ["E02-REQ-11", "E02-REQ-12"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-RES-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/architecture-technique.md"]
after: [7]
refined: true
hitl: false
risk: medium
---

# Mettre à jour un document

## Description
En tant qu’utilisateur connecté, je veux remplacer le fichier d’un document par une nouvelle version afin de garder mes ressources à jour.

## Verification
- Un document garde son nom, son dossier et son adresse quand son fichier est remplacé, et sa date de mise à jour s’affiche.
- Le nouveau texte remplace l’ancien dans la recherche par mots.
- Un fichier refusé ou illisible est expliqué et laisse l’ancienne version intacte.
- Un autre compte ne peut pas mettre à jour ce document.
