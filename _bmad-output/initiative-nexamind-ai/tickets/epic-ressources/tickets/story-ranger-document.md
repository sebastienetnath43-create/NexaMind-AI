---
id: 7
type: story
title: "Ranger un document"
parent: epic-ressources
covers: ["E02-REQ-10"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-RES-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/architecture-technique.md"]
after: [6]
refined: true
hitl: false
risk: low
---

# Ranger un document

## Description
En tant qu’utilisateur connecté, je veux ranger un document dans un dossier afin de le retrouver plus vite.

## Verification
- Un document peut être rangé, déplacé ou sorti d’un dossier depuis la liste et le détail.
- Ouvrir un dossier ne montre que ses documents.
- Un document ajouté depuis un dossier ouvert y est rangé.
- Un dossier supprimé affiche une explication.
- Une session absente ou expirée est refusée sans renvoyer de contenu.
