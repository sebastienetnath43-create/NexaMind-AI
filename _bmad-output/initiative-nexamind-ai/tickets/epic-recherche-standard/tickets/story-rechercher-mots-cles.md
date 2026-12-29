---
id: 1
type: story
title: "Rechercher par mots-clés"
parent: epic-recherche-standard
covers: ["E03-REQ-01", "E03-REQ-02", "E03-REQ-05"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-RES-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/recherche.html", "docs/architecture-technique.md"]
after: ["epic-ressources"]
refined: true
hitl: false
risk: medium
---

# Rechercher par mots-clés

## Description
En tant qu’utilisateur connecté, je veux chercher des mots dans les ressources afin de retrouver un document sans IA.

## Requirements
- **E03-REQ-01:** WHEN une personne envoie des mots-clés, le système shall chercher dans les ressources prêtes.
- **E03-REQ-02:** WHEN un document correspond, le système shall montrer un extrait et permettre de l’ouvrir.
- **E03-REQ-05 (OKR-1):** WHEN une question de démonstration utilise des mots du document, le système shall montrer ce document dans les résultats.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Une recherche contenant des mots d’un document prêt montre ce document.
- Le résultat montre un extrait et ouvre le bon document.
- Une requête vide n’est pas envoyée.

Verify: saisir des mots présents dans un document prêt, ouvrir son résultat, puis essayer une requête vide.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#recherche-documentaire-et-résultats`
- architecture — `docs/architecture-technique.md`, AD-1, AD-7


