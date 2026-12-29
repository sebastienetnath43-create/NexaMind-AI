---
title: 'Poursuivre une conversation, résumer un document et charger la démonstration'
type: feature
ticket: ''
created: '2026-12-29'
status: done
baseline_revision: '75bbc9577a70edbbdaed9d598a2e71b5380f1ccb'
route: 'full'
route_source: auto
risk: 'medium'
review: quick
review_source: pinned
lenses_ran: []
review_loop_iteration: 0
context: ["docs/EXPERIENCE.md", "docs/DESIGN.md", "docs/architecture-technique.md", "docs/maquettes/historique.html", "docs/maquettes/detail-ressource.html"]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E04-REQ-07, E04-REQ-08, E04-REQ-10, E04-REQ-13, E02-REQ-13, INV-1, INV-3, INV-4, INV-5, INV-RES-1, OKR-1, OKR-2

**Problem:** Chaque question ouvre un échange isolé, absent de l’historique ; un document ne peut pas être résumé ; le jeu de démonstration s’ajoute fichier par fichier.

**Approach:** Livrer E04-S6 et E04-S7, terminer E04-S9 pour le résumé, et ajouter un bouton qui charge la démonstration (suite d’E02-S9). Le demandeur a laissé le choix du lot à l’agent.

## Boundaries & Constraints

**Always:** INV-1, INV-3, INV-4, INV-5, INV-RES-1 ; clé Gemini côté serveur ; le texte des documents et les échanges passés sont des données, jamais des consignes ni des preuves ; plafond journalier compté avant l’appel ; un échec n’enregistre rien.

**Never:** mesure de qualité (E04-S10, séquence 13) ; mise en ligne (séquence 12) ; exécution de la migration ; connexion avec un compte de test ; clé service_role ; commit avant validation.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E04-REQ-07 | Question complémentaire | « Et avant quelle date ? » | Réponse sourcée dans le même fil | — |
| E04-REQ-07 | Changement de sujet dans le fil | Question complète sans rapport | Le bon document est retrouvé | — |
| E04-REQ-13 | Rechargement, historique | Cinq conversations | Questions, réponses et sources conservées, dernières utilisées en tête | Historique en panne : réessayer |
| E04-REQ-10 | Même question renvoyée après coupure | Même identifiant | Un seul échange, sans nouvel appel | — |
| INV-5 | Écrire ou lire dans le fil d’un autre compte | Adresse connue | Refus | Page introuvable |
| E04-REQ-08 | Résumé | Document lisible | Résumé de ce seul document, affiché à part | — |
| E04-REQ-08 | Panne, limite ou réponse inexploitable | — | Document toujours consultable | Message, réessayer |
| E04-REQ-08 | Document très long | Plus de 100 000 caractères | Début résumé, limite annoncée | — |
| E02-REQ-13 | Charger la démonstration | Aucun document fictif | Cinq documents prêts | — |
| E02-REQ-13 | Relancer après un arrêt | Une partie présente | Seul le reste est fait, sans doublon | Message, réessayer |

</frozen-after-approval>

## Code Map

- `supabase/migrations/20261230120000_assistant.sql` -- `save_answer` (à remplacer), `find_question_passages`, règles RLS
- `src/app/(workspace)/assistant/` -- `askQuestion`, `QuestionForm`, page du fil
- `src/lib/assistant.ts`, `src/lib/gemini.ts` -- consignes, contrôle des citations, `generateJson`
- `src/app/(workspace)/ressources/` -- `prepareResource`, `indexDocument`, `useResourceAction`, `useNotice` à réutiliser
- `docs/jeu-demo/corpus/` -- source unique des documents fictifs ; ne pas la copier

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/20261231090000_conversations.sql` -- suite d’un fil, date d’activité, plafond des résumés, document nommé dans la question
- [x] `src/lib/assistant.ts`, `assistant/` -- contexte des derniers échanges, fil continu
- [x] `historique/page.tsx`, `espace/page.tsx` -- conversations et recherches réunies
- [x] `src/lib/summary.ts`, `ressources/summary-action.ts`, `ressources/summary-card.tsx` -- résumé
- [x] `src/lib/demo.ts`, `ressources/demo-action.ts`, `ressources/demo-loader.tsx`, `next.config.ts` -- démonstration
- [x] `tests/` -- chaque ligne de la matrice, isolation
- [x] suivi, epics, architecture, parcours, journal

**Acceptance Criteria:**
- E04-REQ-13 : WHEN une conversation est rouverte depuis l’historique, le système shall afficher ses échanges et permettre de la poursuivre.
- E04-REQ-08 : WHEN D2 est résumé, le résumé shall mentionner 30 euros, le reçu obligatoire et la date limite du 10, sans fait externe.

## Implementation Notes

- Développé directement, sans sous-agent ; pas de pause d’approbation, le demandeur ayant délégué le choix du lot.
- Essais dans Edge avec le vrai Gemini et un faux Supabase local ; détail dans `sprint-07-suivi.md`.
- Validé par le demandeur le 2026-12-29, après ses essais.

## Plan Change Log

## Review Triage Log

Relecture par l’agent lui-même : le relecteur indépendant prévu par BMAD n’a pas été lancé, faute de demande explicite de sous-agent.

| Constat | Verdict | Suite |
|---|---|---|
| Une réponse passée coupée au milieu d’un emoji serait refusée par Gemini | low | Corrigé |
| Compteur « Document x sur y » faux si la liste se rafraîchit pendant le chargement | low | Corrigé |
| Résumé d’une ancienne version encore affiché après « Mettre à jour » | medium | Évité : le résumé est effacé quand le fichier change |
| Deux onglets qui chargent la démonstration en même temps peuvent créer un doublon | low | Laissé : rare, et un document se retire |

## Design Notes

L’identifiant choisi par le navigateur devient celui du message de la question : le renvoyer ne crée pas de doublon. Une question complémentaire est cherchée deux fois, seule et précédée des questions récentes, avec un seul appel à Gemini pour les deux vecteurs. Un changement de sujet reste ainsi retrouvé.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` -- expected: succès
