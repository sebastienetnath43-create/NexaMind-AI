---
title: 'Corriger les défauts trouvés à la relecture du commit 4cf8ec9'
type: bugfix
ticket: ''
created: '2026-12-29'
status: built
baseline_revision: '4cf8ec917be8527adcfb9872678316f3df98979d'
route: 'full'
route_source: auto
risk: 'high'
review: 'quick'
review_source: 'pinned'
lenses_ran: [quick]
review_loop_iteration: 0
context: ["docs/EXPERIENCE.md", "docs/architecture-technique.md"]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E04-REQ-01, E02-REQ-03, INV-1, INV-RES-1, OKR-1

**Problem:** Le commit 4cf8ec9 corrige les affiches et les colonnes, mais il abîme des PDF jusque-là bien lus : tableaux dont les cellules ont deux lignes, blocs côte à côte, texte tourné, exposants. Certains délais ne sont pas ceux annoncés.

**Approach:** Ne changer l’ordre d’une page que si le désordre est certain ; dans le doute, garder l’ordre du fichier. Rendre les délais conformes. Signal de réussite : chaque PDF fictif de la matrice garde son sens, et `Sécheresse_hivernale.pdf` reste bien lu.

## Boundaries & Constraints

**Always:** INV-1, INV-RES-1 ; dans le doute, l’ordre du fichier ; une écriture sans réponse reste « non confirmée » ; PDF fictifs dans les tests.

**Never:** nouvelle dépendance ; migration ; reconstruction visuelle des tableaux ; appel à Gemini ; commit avant validation.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E04-REQ-01 | Affiche, colonnes ligne par ligne | Tests existants | Toujours dans l’ordre | — |
| E04-REQ-01 | Tableau « situation, règle », cellules de deux lignes | Enregistré cellule par cellule | Chaque règle suit sa situation | — |
| E04-REQ-01 | En-tête enregistré en dernier | Au-dessus d’un tableau ou de deux adresses | Seul l’en-tête change de place | — |
| E04-REQ-01 | Texte tourné | Page paysage | Ordre du fichier, lignes entières | — |
| E04-REQ-01 | Exposant | « m²/an », « 1er » | Aucun retour à la ligne ajouté | — |
| E04-REQ-01 | Grand tableau | 8 colonnes, 40 lignes | Moins de 100 ms | — |
| E02-REQ-03 | Texte de 10 Mio, liaison lente | Détail, résumé | 60 secondes pour le lire | Message, réessayer |
| INV-1 | Session à renouveler, Supabase muet | Page interne | Refus en 10 secondes environ, au lieu de 30 | Connexion |
| E02-REQ-03 | PDF d’origine absent du stockage | Retrait interrompu | « N’existe plus », sans conseiller de recharger | 404 |

</frozen-after-approval>

## Code Map

- `src/lib/pdf-columns.ts` -- `orderBlocks`, `orderColumns`, `splitAt`, `isProse`, `getOriginalText` ; seul appelant : `src/lib/document-text.ts`
- `node_modules/unpdf/dist/index.mjs:874` -- `extractTextItems` perd l’orientation ; elle est dans `transform` de `getTextContent`
- `src/lib/supabase/timed-fetch.ts` -- délais ; `server.ts`, `proxy.ts` -- `getClaims`
- `ressources/[id]/page.tsx`, `summary-action.ts` -- lectures de `content`
- `ressources/[id]/original/route.ts` -- `linkError`
- `tests/document-text.test.ts`, `tests/timed-fetch.test.ts`, `tests/original-file.test.ts` -- à compléter ; garder les cas existants

## Tasks & Acceptance

**Execution:**
- [x] `tests/document-text.test.ts` -- d’abord les cas de la matrice, qui échouent aujourd’hui
- [x] `src/lib/pdf-columns.ts`, `src/lib/document-text.ts` -- colonnes reconnues seulement si elles alternent à chaque ligne ; en-tête isolé déplacé seul ; texte tourné et exposants laissés tels quels ; calcul de l’ordre pour la meilleure séparation seulement
- [x] `src/lib/supabase/` et les deux lectures de `content` -- 60 secondes pour un texte complet, 10 secondes au total pour vérifier une session
- [x] `ressources/[id]/original/route.ts` -- distinguer un fichier absent d’une absence de réponse
- [x] suivi et journal -- défauts trouvés après la validation du lot

**Acceptance Criteria:**
- E04-REQ-01 : WHEN l’ordre d’une page n’est pas clairement faux, le système shall garder l’ordre du fichier.

## Implementation Notes

- Développé par l’agent principal, sans sous-agent de développement ; relu par un sous-agent indépendant.
- Ordre des blocs : la page est coupée là où un groupe est entièrement au-dessus de l’autre ; seul un morceau réellement mélangé est trié. Cela remplace la recherche d’en-tête et de pied de page limitée à trois morceaux.
- Les cas de tableaux, d’en-têtes et d’exposants sont dans `tests/pdf-columns.test.ts` ; `tests/document-text.test.ts` vérifie un vrai PDF au texte tourné.

## Plan Change Log

## Review Triage Log

Relecture indépendante du commit 4cf8ec9, avant ce plan : high 1, medium 7, low 2. « Reproduit » : essayé avec le code actuel.

| Constat | Verdict | Suite |
|---|---|---|
| Un tableau aux cellules de deux lignes perd le lien entre ses colonnes | high | Reproduit ; ce plan |
| Un en-tête enregistré en dernier fait trier toute la page | medium | Reproduit ; ce plan |
| Texte tourné lu dans le désordre | medium | Reproduit ; ce plan |
| Retour à la ligne ajouté après ou avant un exposant | low | Reproduit ; ce plan |
| Temps de calcul multiplié par colonne | medium | Reproduit : 10 ms à 4 colonnes, 124 ms à 6, 552 ms à 7 ; ce plan |
| Texte complet lu avec un délai de 10 secondes | medium | Confirmé dans le code ; ce plan |
| Environ 30 secondes pour renouveler une session | medium | Confirmé dans auth-js ; ce plan |
| Panne présentée comme une session expirée | medium | Existait avant ; noté dans `deferred-work.md` |
| Écritures de dossier, de nom ou de recherche non confirmées, annoncées comme refusées | medium | Existait avant ; noté dans `deferred-work.md` |
| PDF absent présenté comme une panne | low | Confirmé dans le code ; ce plan |

Aucun problème d’isolation trouvé.

Relecture indépendante de ce plan, 2026-12-29 : medium 9, low 6. Les défauts de PDF marqués « reproduit » ont un test qui échouait avant la correction.

| Constat | Verdict | Suite |
|---|---|---|
| Un en-tête large enregistré en dernier fait trier colonnes et cartes | medium | Reproduit ; corrigé |
| Cellule coupée en interligne 1,5 | medium | Reproduit ; corrigé (jusqu’à 2 hauteurs de texte) |
| Cellule centrée en hauteur lue après la règle voisine | medium | Reproduit ; corrigé |
| Plus de trois morceaux déplacés : toute la page triée | medium | Test ajouté, qui réussissait déjà sur cet exemple ; la limite n’existe plus |
| Dernière ligne d’un bloc prise pour un pied de page | medium | Reproduit ; corrigé |
| Point d’abréviation pris pour une fin de phrase | low | Reproduit ; corrigé par une liste d’abréviations courantes, donc non exhaustive |
| Un texte tourné désactive la correction de la page | medium | Reproduit ; corrigé, sauf page surtout tournée |
| Texte collé sans espace quand la fin de ligne n’est pas signalée | medium | Reproduit ; corrigé |
| Refus en 20 secondes au lieu de 10 | medium | Confirmé ; corrigé pour les pages. Une action serveur peut encore attendre deux fois 10 secondes : accepté |
| `getClaims` sans limite dans l’accueil public et le menu | low | Confirmé ; corrigé |
| 60 secondes accordées à toutes les réponses commencées | medium | Confirmé ; corrigé : seulement les lectures de `content` |
| Le renouvellement continue après l’abandon | low | Confirmé dans le code, effet non vérifié ; noté dans `deferred-work.md` |
| Tout 404 du stockage annoncé comme un fichier supprimé, sans trace | low | Confirmé ; corrigé |
| Texte tourné non testé sur un vrai PDF | low | Confirmé ; test ajouté |
| Suivi et journal absents | low | Faits |

## Design Notes

Une ligne de tableau perdue fausse une réponse ; une phrase mélangée se remarque. En cas de doute, ne rien changer est donc le bon choix.

## Verification

**Commands:**
- `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` -- expected: succès

**Manual checks (if no CLI):**
- Lire de nouveau `Sécheresse_hivernale.pdf` avec le nouveau code : texte inchangé.

**Résultats (2026-12-29) :** 393 tests, lint, types et build réussis avec le plan 2. `Sécheresse_hivernale.pdf` donne un texte identique à celui validé. 3 000 pages fictives tirées au hasard, bien enregistrées : aucune modifiée ; avec un en-tête enregistré en dernier, seul l’en-tête se déplace.
