---
id: 1
type: story
title: "Préparer le texte d’un document"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-01"]
okrs: ["OKR-2"]
invariants: ["INV-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/ressources.html", "docs/architecture-technique.md"]
refined: true
hitl: false
risk: medium
---

# Préparer le texte d’un document

## Description
En tant qu’utilisateur connecté, je veux voir quand un document est préparé afin de savoir s’il pourra être utilisé.

## Requirements
- **E04-REQ-01:** WHEN un fichier accepté est ajouté, le système shall extraire son texte et afficher l’état de préparation.
- **E04-REQ-01:** IF l’extraction échoue, THEN le système shall afficher un échec et permettre une nouvelle tentative.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Le fichier `.txt`, `.md` et PDF texte produit un texte exploitable.
- L’état passe à « Prêt » après une préparation réussie.
- Un échec indique une action pour réessayer.

Verify: ajouter les formats prévus et vérifier les états prêt et échec.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#ajouter-et-organiser-une-ressource`
- architecture — `docs/architecture-technique.md`, AD-1, AD-2


