---
title: 'Ranger les documents dans des dossiers'
type: feature
ticket: ''
created: '2026-12-29'
status: done
baseline_revision: '2bb7f57124344a9700dccb163ced66c6760e8b67'
route: 'full'
route_source: auto
risk: 'low'
review: 'none'
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context: ["docs/EXPERIENCE.md", "docs/DESIGN.md", "docs/architecture-technique.md"]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E02-REQ-09, E02-REQ-10, INV-1, INV-RES-1

**Problem:** Les documents ne peuvent pas être rangés, alors que le modèle suivi par le demandeur propose des dossiers.

**Approach:** Des dossiers à un seul niveau, privés, avec filtre et nombre de documents. Périmètre proposé puis accepté par le demandeur le 2026-12-29.

**Never:** sous-dossiers, catégories, changement de l’indexation, de la recherche ou de l’assistant ; exécution de la migration par l’agent.

</frozen-after-approval>

## Implementation Notes

- Le lien document–dossier porte aussi sur l’espace : la base refuse le dossier d’un autre compte, même hors des règles RLS.
- Le dossier ouvert est dans l’adresse (`?dossier=`) : il survit au rechargement.
- La page des ressources a besoin de la migration ; sans elle, elle affiche l’état d’erreur.

## Review Triage Log

Pas de revue par sous-agents : relecture directe et parcours dans Edge. Lot validé par le demandeur le 2026-12-29.

## Verification

- `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` -- expected: réussite
