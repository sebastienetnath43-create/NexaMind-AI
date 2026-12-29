---
id: 2
type: story
title: "Reprendre une recherche"
parent: epic-historique-standard
covers: ["E05-REQ-02", "E05-REQ-03", "E05-REQ-04"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-5"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/historique.html", "docs/architecture-technique.md"]
after: [1]
refined: true
hitl: false
risk: low
---

# Reprendre une recherche

## Description
En tant qu’utilisateur connecté, je veux ouvrir une ancienne recherche afin de revoir ses résultats.

## Requirements
- **E05-REQ-02:** WHEN une personne ouvre son historique, le système shall trier ses recherches de la plus récente à la plus ancienne.
- **E05-REQ-03:** WHEN une personne sélectionne une recherche passée, le système shall réafficher sa requête et ses résultats.
- **E05-REQ-04:** IF aucune recherche n’existe, THEN le système shall afficher un état vide et une action pour commencer.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Les entrées sont dans l’ordre du plus récent au plus ancien.
- Ouvrir une entrée affiche la requête et ses résultats.
- L’écran vide propose de lancer une recherche.

Verify: ouvrir l’historique vide puis, après une recherche, rouvrir l’entrée enregistrée.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#historique`
- architecture — `docs/architecture-technique.md`, AD-3


