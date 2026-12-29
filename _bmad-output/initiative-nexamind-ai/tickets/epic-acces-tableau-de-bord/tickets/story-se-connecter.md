---
id: 4
type: story
title: "Se connecter"
parent: epic-acces-tableau-de-bord
covers: ["E01-REQ-03", "E01-REQ-07"]
okrs: ["OKR-2"]
invariants: ["INV-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/connexion.html", "docs/architecture-technique.md"]
after: [2]
refined: true
hitl: false
risk: low
---

# Se connecter

## Description
En tant qu’utilisateur inscrit, je veux me connecter afin d’ouvrir mon espace NexaMind.

## Requirements
- **E01-REQ-07:** WHEN un utilisateur inscrit soumet des identifiants valides, le système shall ouvrir une session.
- **E01-REQ-03:** IF la connexion échoue, THEN le système shall expliquer l’erreur et permettre une nouvelle tentative.

## Verification
- Un compte valide ouvre une session.
- Un identifiant incorrect affiche une explication sans effacer l’adresse e-mail.
- Le lien vers l’inscription reste accessible depuis la connexion.

Verify: se connecter avec un compte existant, puis essayer un mot de passe incorrect.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md`, `docs/maquettes/connexion.html`
- architecture — `docs/architecture-technique.md`, AD-1, AD-5
