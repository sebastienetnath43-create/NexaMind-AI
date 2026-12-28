---
id: 2
type: story
title: "Comprendre les résultats de recherche"
parent: epic-recherche-standard
covers: ["E03-REQ-03", "E03-REQ-04"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-RES-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/recherche.html", "docs/maquettes/etats.html", "docs/architecture-technique.md"]
after: [1]
refined: true
hitl: false
risk: low
---

# Comprendre les résultats de recherche

## Description
En tant qu’utilisateur connecté, je veux voir un extrait ou un état sans résultat afin de décider quoi faire ensuite.

## Requirements
- **E03-REQ-03:** IF une requête est vide ou ne trouve rien, THEN le système shall expliquer la situation et proposer une action utile.
- **E03-REQ-04:** IF la recherche échoue, THEN le système shall garder la requête et proposer une nouvelle tentative.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Une requête vide explique quoi saisir.
- Une recherche sans résultat propose de reformuler ou d’ajouter un document.
- Une erreur garde le texte de la requête et propose de réessayer.

Verify: essayer une requête vide, une requête sans correspondance et une recherche en erreur.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#recherche-documentaire-et-résultats`, `docs/EXPERIENCE.md#états-communs`
- architecture — `docs/architecture-technique.md`, AD-1, AD-7


