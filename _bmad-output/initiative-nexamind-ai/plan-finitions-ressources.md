---
title: 'Terminer le parcours des ressources'
type: feature
ticket: ''
created: '2026-12-29'
status: done
baseline_revision: '8ce97dfea84992302d8f3b27ce7b4fb05b87f22c'
route: 'oneshot'
route_source: auto
risk: 'low'
review: 'none'
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context: ["docs/EXPERIENCE.md", "docs/DESIGN.md", "docs/architecture-technique.md", "docs/maquettes/ressources.html"]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E02-REQ-01, E02-REQ-02, E02-REQ-04, E02-REQ-05, E02-REQ-07, INV-1, INV-RES-1

**Problem:** Les cinq stories de l’E02 sont codées, mais quatre points des écrans validés manquent : la zone de dépôt, un message clair quand la session expire pendant un ajout, la reprise quand un détail ne charge pas, et la confirmation après un renommage ou un retrait.

**Approach:** Compléter les écrans existants. Pas de changement de l’indexation, de la recherche ni de l’assistant (séquence 9), pas de mise en ligne (séquence 12), pas de migration.

**Success signal:** une personne dépose un fichier dans la zone prévue, sait tout de suite s’il est refusé, et voit la confirmation de chaque renommage ou retrait.

</frozen-after-approval>

## Implementation Notes

Route directe : ajouts courts, sans changement de base de données.

- Le fichier est validé à la sélection, donc plus au moment de l’envoi ; le serveur contrôle toujours le texte extrait.
- La confirmation est dans le `layout` des ressources, car la ligne retirée disparaît avec son composant.
- Une panne réseau pendant le renouvellement de la session reste une erreur d’ajout ; seule une session absente renvoie à la connexion.

## Review Triage Log

Pas de revue par sous-agents : relecture directe et parcours dans Edge. Lot validé par le demandeur le 2026-12-29.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` -- expected: réussite
