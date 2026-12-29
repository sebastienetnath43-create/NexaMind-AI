---
id: 12
type: story
title: "Combiner les recherches par mots et par sens"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-14"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-RES-1"]
context: ["docs/EXPERIENCE.md", "docs/architecture-technique.md"]
after: [3, 11]
refined: true
hitl: false
risk: high
---

# Combiner les recherches par mots et par sens

## Description
En tant qu’utilisateur connecté, je veux que les recherches par mots et par sens soient combinées afin de retrouver les ressources pertinentes.

## Requirements
- **E04-REQ-14:** WHEN une personne lance une recherche IA, le système shall combiner les correspondances par mots et par sens et dédupliquer les ressources.
- **E04-REQ-14:** IF aucune recherche ne trouve de correspondance, THEN le système shall afficher un état vide compréhensible.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Une requête avec les mots du document retrouve la ressource.
- Une reformulation retrouve la ressource par le sens.
- Une ressource présente dans les deux ensembles apparaît une seule fois.
- Une requête sans correspondance affiche un état vide.

Verify: lancer une requête exacte, une requête reformulée et une requête sans correspondance.

## References
- design — `docs/EXPERIENCE.md`, `docs/maquettes/recherche.html`
- architecture — `docs/architecture-technique.md`, AD-2, AD-7


