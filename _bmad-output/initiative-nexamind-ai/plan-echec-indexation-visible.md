---
title: 'Garder visible l’échec d’une indexation'
type: bugfix
ticket: ''
created: '2026-12-29'
status: built
baseline_revision: '4cf8ec917be8527adcfb9872678316f3df98979d'
route: 'full'
route_source: auto
risk: 'medium'
review: 'quick'
review_source: 'pinned'
lenses_ran: [quick]
review_loop_iteration: 0
context: ["docs/EXPERIENCE.md", "docs/architecture-technique.md", "_bmad-output/initiative-nexamind-ai/tickets/epic-rag-assistant-ia/tickets/story-indexer-passages.md"]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E04-REQ-02, INV-1, INV-RES-1, OKR-1

**Problem:** Quand l’indexation échoue, le message disparaît au rechargement : le document affiche « À indexer », comme s’il n’avait jamais été essayé. E04-S11 demande un échec visible, qui peut être retraité.

**Approach:** Enregistrer l’échec avec le document et l’afficher dans les listes et le détail, avec « Réessayer ». Signal de réussite : après un échec et un rechargement, l’état reste « Indexation échouée » ; après une relance réussie, il devient « Prêt ».

## Boundaries & Constraints

**Always:** INV-1, INV-RES-1 ; seul le serveur écrit cet état ; le travail déjà fait est conservé ; un document dont l’indexation a échoué reste trouvable par ses mots ; la migration est écrite, jamais exécutée.

**Never:** relance automatique ; enregistrement du message ou du détail technique de l’erreur ; nouvelle table ; changement de la recherche ou de l’assistant ; appel à Gemini, compte de test ou clé service_role dans les vérifications ; commit avant validation.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E04-REQ-02 | Gemini échoue | Document prêt, non indexé | « Indexation échouée » après rechargement | Message et « Réessayer » |
| E04-REQ-02 | Limite du jour atteinte | Passages restants | Même état ; le travail fait est conservé | Message : reprendre demain |
| E04-REQ-02 | Relance réussie | État en échec | « Prêt », sans doublon | — |
| E04-REQ-02 | Relance qui avance, puis page fermée | Un lot enregistré | « À indexer » | — |
| E04-REQ-02 | Fichier remplacé | État en échec | « À indexer » pour le nouveau texte | — |
| E04-REQ-02 | Fichier remplacé pendant l’appel à Gemini | Ancienne tentative en échec | Le nouveau fichier n’est pas marqué en échec | Message : recharger la page |
| E04-REQ-02 | Deux tentatives simultanées | L’une réussit, l’autre échoue | « Prêt » | — |
| INV-1 | Un compte écrit cet état lui-même | Requête directe | Refus | permission denied |

</frozen-after-approval>

## Code Map

- `supabase/migrations/20261229180000_semantic_search.sql` -- `reset_resource_indexed` et `save_passage_embeddings`, à remplacer dans une nouvelle migration sans changer leurs droits
- `src/app/(workspace)/ressources/actions.ts` -- `indexResource` : chaque sortie en erreur après la vérification du document ; garde sur `storage_path`, comme `prepareResource`
- `src/lib/resources.ts` -- `ResourceSummary`, `getResourceStatus`
- `src/app/(workspace)/espace/page.tsx`, `ressources/page.tsx`, `ressources/[id]/page.tsx` -- colonnes lues, carte d’indexation
- `src/app/(workspace)/ressources/resource-actions.tsx` -- `IndexButton` ne rafraîchit la page qu’en cas de succès
- `upload-form.tsx`, `demo-loader.tsx` -- rafraîchissent déjà après un échec ; ne pas changer
- `tests/semantic-migration.test.ts`, `tests/supabase-database.ts` -- modèle pour tester une migration ; `tests/prepare-resource.test.ts` -- modèle pour l’action

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/20261231120000_index_failures.sql` -- colonne `resources.index_failed` (faux par défaut), remise à faux par un nouveau texte ou un lot enregistré
- [x] `src/app/(workspace)/ressources/actions.ts` -- noter l’échec, sauf document déjà indexé ou fichier remplacé
- [x] `src/lib/resources.ts` et les trois pages -- état « Indexation échouée », carte et libellé « Réessayer »
- [x] `src/app/(workspace)/ressources/resource-actions.tsx` -- rafraîchir aussi après un échec, en gardant le message
- [x] `tests/` -- chaque ligne de la matrice ; isolation : un compte ne voit pas l’état d’un autre et ne peut pas l’écrire
- [x] suivi, `docs/EXPERIENCE.md`

**Acceptance Criteria:**
- E04-REQ-02 : WHEN une page est rechargée après un échec d’indexation, le système shall afficher « Indexation échouée » dans l’accueil, la liste et le détail.
- E04-REQ-02 : WHEN la personne relance l’indexation, le système shall reprendre les passages restants sans créer de doublon.

## Implementation Notes

- Développé par l’agent principal, sans sous-agent de développement ; relu par un sous-agent indépendant.
- Sans `SUPABASE_SECRET_KEY`, l’échec ne peut pas être enregistré : seul le serveur écrit cet état. Le message s’affiche et le journal du serveur le signale.
- Les pages et le bouton n’ont pas de test automatique : la liste, le détail et « Réessayer » ont été vus dans Edge avec un faux Supabase, avant les corrections de la relecture. L’accueil n’a pas été regardé.

## Plan Change Log

## Review Triage Log

Relecture indépendante, 2026-12-29 : medium 4, low 4. Aucun problème d’isolation ou de droits.

| Constat | Verdict | Suite |
|---|---|---|
| Fichier remplacé pendant l’appel : le message ne dit pas de recharger | medium | Confirmé ; corrigé et testé |
| Deux tentatives simultanées peuvent rendre un document indexé « À indexer » | medium | Confirmé par lecture ; corrigé en réservant la ressource au début de la fonction |
| Interblocage possible avec le remplacement d’un fichier | medium | Confirmé par lecture ; même correction, avec refus si le fichier a changé pendant l’attente |
| Message retardé jusqu’à 60 secondes si Supabase est muet | medium | Confirmé ; limité à 10 secondes |
| Clé serveur absente : échec non enregistré | low | Limite acceptée ; trace ajoutée au journal du serveur |
| Ancienne erreur affichée après « Mettre à jour » | low | Confirmé ; corrigé |
| Matrice incomplète dans les tests | low | Limite du jour, reprise et message complétés ; affichage non testé automatiquement |
| Suivi absent | low | Fait |

Les courses entre deux connexions ne sont pas reproduites : la base de test n’en a qu’une.

## Design Notes

Un booléen suffit : `status` décrit la lecture du fichier, et le mettre à « failed » retirerait le document de la recherche par mots. Le message exact n’est pas enregistré : la relance le redonne.

La migration doit être exécutée avant d’ouvrir la nouvelle version : sans la colonne, la liste des ressources ne se charge pas.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` -- expected: succès

**Résultats (2026-12-29) :** 393 tests, lint, types et build réussis. Aucun appel à Gemini. Migration non exécutée.
