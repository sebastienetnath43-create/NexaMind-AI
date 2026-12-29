---
title: 'Mettre à jour un document et préparer le jeu de démonstration'
type: feature
ticket: ''
created: '2026-12-29'
status: done
baseline_revision: 'f57ef38464ae0002ff3cb29faa90dc6f805a35bb'
route: 'full'
route_source: auto
risk: 'medium'
review: 'none'
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context: ["docs/EXPERIENCE.md", "docs/architecture-technique.md", "docs/jeu-essai-rag.md"]
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E02-REQ-11, E02-REQ-12, E02-REQ-13, INV-1, INV-RES-1, OKR-2

**Problem:** Les stories E02-S1 à S7 sont livrées, mais changer le contenu d’un document oblige à le retirer puis à l’ajouter de nouveau : son dossier et ses liens dans l’historique sont perdus. Le corpus de démonstration n’existe que dans un tableau.

**Approach:** Remplacer le fichier d’un document en gardant la même ligne en base, et écrire le corpus validé dans de vrais fichiers. Le demandeur a laissé le choix du lot à l’agent.

## Boundaries & Constraints

**Always:** INV-1, INV-RES-1 ; l’ancienne version reste intacte tant que la nouvelle n’est pas lue et enregistrée ; le navigateur n’écrit ni le texte ni l’état.

**Never:** nouvelles fonctions d’indexation, de vectorisation, de recherche ou d’assistant (séquence 9) ; historique des versions ; envoi des gros fichiers sur Vercel (séquence 12) ; exécution de la migration ; connexion avec un compte de test ; commit.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E02-REQ-11 | Nouvelle version | Fichier lisible, même format | Texte, taille et date remplacés ; nom, dossier et adresse gardés ; ancien fichier supprimé | — |
| E02-REQ-11 | Autre format | TXT remplacé par PDF | L’extension du nom suit le nouveau fichier | Nom trop long : refus |
| E02-REQ-12 | Fichier illisible | PDF abîmé | Ancienne version intacte, nouveau fichier supprimé | Message expliqué |
| E02-REQ-12 | Modification simultanée | Fichier remplacé ailleurs entre-temps | Aucune écriture | Message, rechargement proposé |
| INV-RES-1 | Autre compte | Document ou chemin d’un autre espace | Refus, rien n’est modifié ni supprimé | « n’existe plus » |

</frozen-after-approval>

## Code Map

- `src/app/(workspace)/ressources/upload-form.tsx` -- envoi vers Storage à partager avec la mise à jour
- `src/app/(workspace)/ressources/actions.ts` -- préparation et indexation : ne pas écrire l’ancien texte sur le nouveau
- `supabase/migrations/20261229150000_search_history.sql`, `20261229180000_semantic_search.sql` -- déclencheurs qui recréent déjà les passages et remettent `indexed` à faux ; à réutiliser

## Tasks & Acceptance

**Execution:**
- [x] `supabase/migrations/20261229233000_resource_updates.sql` -- date de mise à jour
- [x] `src/lib/resources.ts`, `ressources/upload-file.ts`, `ressources/replace-action.ts` -- remplacement
- [x] `ressources/replace-button.tsx`, `page.tsx`, `[id]/page.tsx` -- écran
- [x] `docs/jeu-demo/` -- corpus et fichiers d’essai
- [x] `tests/` -- action, isolation, corpus

**Acceptance Criteria:**
- E02-REQ-11 : WHEN une nouvelle version est enregistrée, le système shall afficher « Mis à jour le » dans la liste et le détail.
- E02-REQ-13 : Le projet shall fournir les cinq documents avec les textes de preuve exacts de `docs/jeu-essai-rag.md`.

## Implementation Notes

- Le nouveau fichier a sa propre adresse : l’ancien n’est supprimé qu’après l’enregistrement. Si la réponse de la base se perd, aucun fichier n’est supprimé.
- La préparation et l’indexation existantes vérifient maintenant que le fichier n’a pas changé pendant leur travail. C’est leur seule modification.
- La mise à jour ne lance pas l’indexation : le bouton « Indexer ce document » existant reste disponible.
- Limite connue : entre la dernière vérification et l’enregistrement des vecteurs, un remplacement au même instant reste possible. À fermer dans `save_passage_embeddings` à la séquence 9.

## Plan Change Log

## Review Triage Log

Pas de revue par sous-agents : relecture directe et parcours dans Edge. Lot validé par le demandeur le 2026-12-29.

## Verification

- `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` -- expected: réussite
