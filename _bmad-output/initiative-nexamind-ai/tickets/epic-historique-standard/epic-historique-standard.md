---
type: epic
title: "Historique des recherches"
parent: initiative-nexamind-ai
covers: ["CAP-5"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-5"]
sources: ["_bmad-output/nexamind-ai/prd-nexamind-ai.md", "docs/EXPERIENCE.md", "docs/DESIGN.md", "docs/architecture-technique.md"]
after: ["epic-recherche-standard"]
refined: true
status: done
risk: medium
---

# E05 — Historique des recherches

## Description
Une personne connectée retrouve ses recherches après rechargement et peut rouvrir leurs résultats.

## Outcome
Les recherches du compte restent consultables et privées.

## Invariants
- **INV-1 — Accès protégé :** Le système shall refuser les fonctions et contenus internes aux personnes sans session valide.
- **INV-5 — Historique privé :** Chaque compte shall consulter uniquement ses recherches et conversations.

## Requirements
- **E05-REQ-01 :** WHEN une recherche se termine, le système shall enregistrer sa requête, sa date et ses résultats.
- **E05-REQ-02 :** WHEN une personne ouvre l’historique, le système shall lister ses recherches de la plus récente à la plus ancienne.
- **E05-REQ-03 :** WHEN une personne sélectionne une recherche enregistrée, le système shall réafficher sa requête et ses résultats.
- **E05-REQ-04 :** IF une personne n’a aucune recherche enregistrée, THEN le système shall afficher un état vide avec une action pour commencer.
- **E05-REQ-05 (OKR-2) :** WHEN une personne recharge l’historique, le système shall conserver les recherches enregistrées de son compte.

## Story Coverage Matrix
| Story | Slice | Requirements Covered | Binding Invariants | OKRs Moved |
|---|---|---|---|---|
| E05-S1 | Enregistrer une recherche | 01, 05 | INV-1, INV-5 | OKR-2 |
| E05-S2 | Reprendre une recherche | 02–04 | INV-1, INV-5 | OKR-2 |

## Done when
- Une recherche subsiste après rechargement et peut être reprise.
- Une personne ne voit que son historique.

## Boundaries
- Les conversations sont enregistrées dans E04 après livraison de l’assistant.

## References
- prd — `_bmad-output/nexamind-ai/prd-nexamind-ai.md`, CAP-5
- ux — `docs/DESIGN.md`, `docs/EXPERIENCE.md#historique`
- architecture — `docs/architecture-technique.md`, AD-3
