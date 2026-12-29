---
id: 6
type: story
title: "Gérer des dossiers"
parent: epic-ressources
covers: ["E02-REQ-09"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-RES-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/architecture-technique.md"]
after: [5]
refined: true
hitl: false
risk: low
---

# Gérer des dossiers

## Description
En tant qu’utilisateur connecté, je veux créer, renommer et supprimer des dossiers afin d’organiser mon espace.

## Verification
- Un nouveau dossier apparaît avec son nombre de documents.
- Un nom vide, trop long ou déjà pris est expliqué.
- Supprimer un dossier demande confirmation et garde ses documents dans « Sans dossier ».
- Un autre compte ne voit pas ces dossiers.
- Une session absente ou expirée est refusée sans renvoyer de contenu.
