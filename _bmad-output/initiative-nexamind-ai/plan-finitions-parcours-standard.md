---
title: 'Terminer le sprint 1 et le parcours sans IA'
type: feature
ticket: ''
created: '2026-12-29'
status: done
baseline_revision: 'c40ed90235811efa19b0291af0e31db25bc00e97'
route: 'oneshot'
route_source: auto
risk: 'low'
review: 'none'
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context: ["docs/EXPERIENCE.md", "docs/DESIGN.md", "docs/architecture-technique.md", "docs/maquettes/accueil.html"]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-04, E01-REQ-05, E02-S3, E05-REQ-03, INV-1

**Problem:** Les stories sans IA sont codées, mais certains critères ne sont pas remplis : accueil non personnalisé et sans reprise d’activité, session expirée non expliquée, pages « introuvable » et « erreur » par défaut en anglais.

**Approach:** Compléter ces écrans avec les données existantes. Pas d’assistant, de vectorisation ni de RAG (séquence 9), pas de mise en ligne (séquence 12), pas de migration.

**Success signal:** une personne connectée est saluée par son nom, reprend une recherche depuis l’accueil, et comprend quoi faire quand sa session expire ou qu’une page n’existe pas.

</frozen-after-approval>

## Implementation Notes

Route directe : ajouts courts, sans changement de base de données.

- Le nom est lu dans `user_metadata.full_name` ; il sert à l’affichage seulement.
- Le proxy ne redirige plus les actions serveur (`next-action`) : chaque action revérifie la session et redirige elle-même.
- Le message de session couvre « absente » et « expirée » : le proxy ne distingue pas les deux cas.
- Surprise : sur mobile, « Historique » était hors de l’écran ; le menu passe maintenant à la ligne.

## Review Triage Log

Pas de revue par sous-agents : relecture directe et parcours dans Edge. Lot validé par le demandeur le 2026-12-29.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` -- expected: réussite
