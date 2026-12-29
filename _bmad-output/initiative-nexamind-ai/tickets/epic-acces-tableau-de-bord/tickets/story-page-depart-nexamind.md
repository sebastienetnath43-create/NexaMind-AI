---
id: 1
type: story
title: "Page de départ NexaMind"
parent: epic-acces-tableau-de-bord
covers: ["E01-REQ-01"]
okrs: ["OKR-2"]
invariants: ["INV-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/accueil.html", "docs/architecture-technique.md"]
refined: true
hitl: false
risk: low
---

# Page de départ NexaMind

## Description
En tant que visiteur, je veux voir une page NexaMind avec les accès connexion et inscription afin de comprendre comment commencer.

## Requirements
- **E01-REQ-01:** WHEN un visiteur ouvre NexaMind, le système shall afficher le nom NexaMind et des accès à la connexion et à l’inscription.
- **E01-REQ-01:** IF l’écran est étroit, THEN le système shall garder les textes et actions visibles sans défilement horizontal.

## Verification
- Le nom NexaMind et les deux actions sont visibles.
- Les actions ouvrent chacune le bon formulaire.
- La page reste lisible sur une fenêtre mobile.

Verify: ouvrir la page de départ, suivre les deux liens et vérifier l’affichage en largeur mobile.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#écrans-et-contenu`
- architecture — `docs/architecture-technique.md`, AD-1
