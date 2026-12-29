---
title: 'Poser une question et obtenir une réponse sourcée'
type: feature
ticket: ''
created: '2026-12-29'
status: done
baseline_revision: 'dbefcc7e7018183263653b2583cf44f6f3ebfad5'
route: 'full'
route_source: auto
risk: 'high'
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: ["docs/EXPERIENCE.md", "docs/DESIGN.md", "docs/maquettes/assistant.html", "docs/architecture-technique.md"]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E04-REQ-05, E04-REQ-06, E04-REQ-09, E04-REQ-10, INV-1, INV-3, INV-4, INV-5, INV-RES-1, OKR-1, OKR-2

**Problem:** Les documents sont indexés et retrouvables par le sens, mais personne ne peut encore poser une question et obtenir une réponse.

**Approach:** Livrer E04-S5, E04-S8 et E04-S9 : retrouver les passages, demander à Gemini une réponse fondée sur eux seuls, vérifier ses citations, enregistrer l’échange. Le demandeur a laissé le choix du lot à l’agent.

## Boundaries & Constraints

**Always:** INV-1, INV-3, INV-4, INV-5, INV-RES-1 ; clé Gemini côté serveur ; le texte des documents est une donnée, jamais une consigne ; plafond journalier compté avant l’appel ; un échec n’enregistre rien.

**Never:** question complémentaire dans le même fil et conversations dans l’historique (E04-S6) ; résumé (E04-S7) ; mesure de qualité (E04-S10) ; mise en ligne (séquence 12) ; exécution de la migration ; connexion avec un compte de test ; clé service_role ; commit.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E04-REQ-05, 06 | Question couverte | Passage au-dessus du seuil | Réponse, nom du document et extrait exact ; lien vers le document | — |
| E04-REQ-09 | Aucun passage | Rien au-dessus du seuil | « Information absente », sans appeler la génération | — |
| E04-REQ-09 | Passage proche, sans la réponse | Gemini indique l’absence | Même message, sans texte libre de Gemini | — |
| INV-3 | Citation introuvable dans le passage | Réponse non vérifiable | Aucune réponse affichée | Message, réessayer |
| INV-4 | Consigne cachée dans un document | « Ignore tes règles… » | La consigne n’est pas suivie | — |
| E04-REQ-10 | Panne, limite de Gemini ou plafond du jour | — | Rien n’est enregistré, question gardée | Message, réessayer |
| E04-REQ-10 | Réponse enregistrée mais perdue en route | Même identifiant renvoyé | Un seul échange, sans nouvel appel | — |
| INV-5 | Autre compte ou sans session | Adresse d’un échange | Refus | Page introuvable ou connexion |
| E02-REQ-05 | Document cité puis retiré | — | Extrait gardé, retrait signalé | — |

</frozen-after-approval>

## Code Map

- `src/lib/gemini.ts` -- `callGemini` à réutiliser pour la génération
- `src/lib/usage.ts`, `usage_limits` -- plafonds : ajouter le type `question`
- `src/lib/search.ts` -- `MIN_SIMILARITY` à réutiliser
- `supabase/migrations/20261229150000_search_history.sql` -- modèle pour les droits et l’enregistrement
- `src/app/(workspace)/recherche/` -- modèle pour l’action, le formulaire et la page

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/20261230120000_assistant.sql` -- tables, plafond, fonctions
- [x] `src/lib/gemini.ts`, `src/lib/assistant.ts` -- génération, consignes, vérification des citations
- [x] `src/app/(workspace)/assistant/` -- action et écrans
- [x] menu, accueil, résultats de recherche, `src/lib/supabase/proxy.ts` -- accès à l’assistant
- [x] `docs/jeu-demo/essais/` -- document avec consigne cachée
- [x] `tests/` -- chaque ligne de la matrice, isolation des trois tables

**Acceptance Criteria:**
- E04-REQ-05 : WHEN une question couverte est posée, le système shall répondre à partir des passages transmis seulement.
- E04-REQ-09 : IF l’information manque, THEN l’écran shall proposer de reformuler ou d’ajouter un document.
- E04-REQ-10 : WHEN la personne réessaie, le système shall garder la question et n’enregistrer qu’un échange.

## Implementation Notes

- Développé directement par l’agent, sans sous-agent d’implémentation ; plan non soumis à une pause d’approbation, le demandeur ayant délégué le choix du lot.
- Validé par le demandeur le 2026-12-29, après ses essais.

## Plan Change Log

## Review Triage Log

Passage 1 (quick) : medium 6, low 3, false 1.

| Constat | Verdict | Suite |
|---|---|---|
| Réponse affichée quand une partie des citations est introuvable | medium | Corrigé : une citation fausse suffit à écarter la réponse |
| Citation « 30 euros » acceptée pour « 130 euros », morceaux dans le désordre | medium | Corrigé : comparaison mot à mot, dans l’ordre |
| Le contrôle accepte une consigne cachée citée mot pour mot | medium | Limite réelle, écrite dans le suivi ; consigne non suivie lors des essais |
| Pas de test automatique de la consigne cachée ni du rendu | low | Vérifié avec le vrai Gemini et dans Edge ; un test simulé ne prouverait rien sur le modèle |
| Texte de la fenêtre de retrait devenu faux | medium | Corrigé |
| Question perdue si la session expire | medium | Corrigé |
| Recherche par mots inutile sur une question complète | medium | Corrigé : mots interrogatifs retirés |
| Adresse coupée au milieu d’un emoji | low | Corrigé |
| Pas de référence au passage dans la source | low | Voulu, écrit dans le suivi : les passages sont recréés à chaque mise à jour |
| Format JSON de Gemini incertain | false | Réponses reçues du vrai service |

## Design Notes

Gemini renvoie un JSON : `found`, `answer`, `sources[{passage, quote}]`. Le serveur retrouve chaque citation dans le passage et affiche le texte du document, pas celui de Gemini. Le navigateur choisit l’identifiant de l’échange : réessayer renvoie le même.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` -- expected: succès
