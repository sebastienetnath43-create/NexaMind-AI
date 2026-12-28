---
type: epic
title: "Recherche standard"
parent: initiative-nexamind-ai
covers: ["CAP-3"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-RES-1"]
sources: ["_bmad-output/nexamind-ai/prd-nexamind-ai.md", "docs/EXPERIENCE.md", "docs/DESIGN.md", "docs/architecture-technique.md"]
after: ["epic-ressources"]
refined: true
risk: medium
---

# E03 — Recherche standard

## Description
Une personne connectée cherche dans les ressources par mots-clés, voit des extraits et peut ouvrir un document.

## Outcome
L’utilisateur retrouve une ressource sans dépendre de l’assistant IA.

## Invariants
- **INV-1 — Accès protégé :** Le système shall refuser les fonctions et contenus internes aux personnes sans session valide.
- **INV-RES-1 — Ressources de démonstration :** Toute personne connectée shall pouvoir consulter et gérer les ressources communes du MVP.

## Requirements
- **E03-REQ-01 :** WHEN une personne envoie des mots-clés, le système shall chercher dans les ressources prêtes et afficher les correspondances.
- **E03-REQ-02 :** WHEN un résultat est affiché, le système shall montrer un extrait et ouvrir la ressource correspondante.
- **E03-REQ-03 :** IF la requête est vide ou sans résultat, THEN le système shall expliquer la situation et proposer une prochaine action.
- **E03-REQ-04 :** IF la recherche échoue, THEN le système shall conserver la requête et proposer de réessayer.
- **E03-REQ-05 (OKR-1) :** WHEN une recherche de démonstration vise un document présent, le système shall afficher ce document parmi les résultats pertinents.

## Story Coverage Matrix
| Story | Slice | Requirements Covered | Binding Invariants | OKRs Moved |
|---|---|---|---|---|
| E03-S1 | Recherche par mots-clés | 01–02, 05 | INV-1, INV-RES-1 | OKR-1 |
| E03-S2 | États sans résultat ou erreur | 03–04 | INV-1, INV-RES-1 | OKR-1 |

## Done when
- Une recherche par mots-clés retrouve et ouvre des ressources prêtes.
- Les cas vide, aucun résultat et erreur ont une issue compréhensible.

## Boundaries
- Non-goal : recherche sémantique et réponses générées ; elles appartiennent à E04.

## References
- prd — `_bmad-output/nexamind-ai/prd-nexamind-ai.md`, CAP-3
- ux — `docs/DESIGN.md`, `docs/EXPERIENCE.md#recherche-documentaire-et-résultats`
- architecture — `docs/architecture-technique.md`, AD-1, AD-7
