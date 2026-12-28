---
id: 5
type: story
title: "Retirer une ressource"
parent: epic-ressources
covers: ["E02-REQ-07", "E02-REQ-08"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-RES-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/ressources.html", "docs/maquettes/detail-ressource.html", "docs/architecture-technique.md"]
after: [4]
refined: true
hitl: false
risk: low
---

# Retirer une ressource

## Description
En tant qu’utilisateur connecté, je veux retirer un document avec confirmation afin d’enlever une ressource devenue inutile.

## Requirements
- **E02-REQ-07:** WHEN une personne demande à retirer une ressource, le système shall demander confirmation avant de la retirer.
- **E02-REQ-07:** IF la personne annule, THEN le système shall garder la ressource dans la liste.
- **E02-REQ-08:** WHEN le retrait est confirmé, le système shall supprimer le fichier et ses passages/vecteurs.
- **E02-REQ-08:** WHEN une citation historique concerne la ressource retirée, le système shall conserver son titre et extrait et signaler le retrait.
- **E02-REQ-08:** WHEN un résultat historique concerne la ressource retirée, le système shall l’indiquer comme indisponible.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Le retrait demande une confirmation.
- Annuler laisse le document dans la liste.
- Confirmer enlève le document de la liste.
- Après confirmation, le fichier et les passages ne sont plus disponibles dans Storage ou la recherche.
- Une ancienne citation garde son titre et son extrait et indique le retrait ; un ancien résultat de recherche indique que la ressource est indisponible.

Verify: demander le retrait, annuler, puis confirmer le retrait d’une ressource.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md`, `docs/maquettes/ressources.html`, `docs/maquettes/detail-ressource.html`
- architecture — `docs/architecture-technique.md`, AD-1, AD-3


