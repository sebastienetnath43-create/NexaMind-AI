---
id: 1
type: story
title: "Ajouter un document"
parent: epic-ressources
covers: ["E02-REQ-01", "E02-REQ-02"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-RES-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/ressources.html", "docs/architecture-technique.md"]
after: ["epic-acces-tableau-de-bord"]
refined: true
hitl: false
risk: medium
---

# Ajouter un document

## Description
En tant qu’utilisateur connecté, je veux ajouter un fichier texte, Markdown ou PDF texte afin de le rendre disponible dans mon espace.

## Requirements
- **E02-REQ-01:** WHEN une personne connectée choisit un `.txt`, `.md` ou PDF texte, le système shall enregistrer le fichier et montrer son état.
- **E02-REQ-02:** IF le format ou la taille n’est pas accepté, THEN le système shall refuser le fichier et indiquer les formats attendus.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Les fichiers `.txt`, `.md` et PDF texte peuvent être sélectionnés et ajoutés.
- Un format refusé affiche une explication avant l’envoi.
- Après l’envoi, la ressource apparaît avec son état.

Verify: ajouter un fichier de chaque format accepté, puis essayer un format refusé.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#ajouter-et-organiser-une-ressource`
- architecture — `docs/architecture-technique.md`, AD-1, AD-3, AD-5


