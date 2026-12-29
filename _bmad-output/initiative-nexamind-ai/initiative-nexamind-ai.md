---
type: initiative
title: "NexaMind AI — MVP"
covers: [CAP-1, CAP-2, CAP-3, CAP-4, CAP-5]
okrs: [OKR-1, OKR-2]
sources:
  - _bmad-output/nexamind-ai/prd-nexamind-ai.md
  - docs/EXPERIENCE.md
  - docs/DESIGN.md
  - docs/architecture-technique.md
  - _bmad-output/plan-supabase-client-integration.md
risk: medium
---

# NexaMind AI — MVP

## Description

Livrer une application de connaissances utilisable dans le navigateur : accès sécurisé, ressources, recherche, historique, puis assistant documentaire avec RAG. Les capacités et mesures viennent du [PRD](../nexamind-ai/prd-nexamind-ai.md), les parcours des documents UX et les choix techniques de l’architecture.

## Outcome

Un collaborateur connecté peut ajouter et retrouver des ressources, puis obtenir des réponses vérifiables à partir de ces ressources.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Children |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Questions avec réponse présente dont la réponse est appuyée par un passage pertinent | Inconnue | 7/10 | 9/10 | 10/10 | Jeu figé de 10 questions avec réponse présente ; comparer chaque réponse au document source | E03, E04 |
| OKR-1 | Questions sans réponse correctement signalées comme non couvertes | Inconnue | 4/5 | 5/5 | 5/5 | Jeu figé de 5 questions sans réponse présente ; vérifier qu’aucun fait n’est inventé | E04 |
| OKR-2 | Parcours de démonstration terminés sans erreur bloquante | Inconnue | 4/5 | 5/5 | 5/5 | Parcours connexion, ajout, recherche, question et retour à l’historique | E01, E02, E03, E04, E05 |
| OKR-2 | Échanges toujours consultables après rechargement | Inconnue | 4/5 | 5/5 | 5/5 | Créer cinq échanges, recharger et vérifier leur présence | E04, E05 |

## Capabilities

| ID | Capability / Workstream | Owning Children | OKRs Moved |
| --- | --- | --- | --- |
| CAP-1 | Accès utilisateur et tableau de bord | E01 | OKR-2 |
| CAP-2 | Gestion des ressources et préparation pour l’index | E02, E04 | OKR-1, OKR-2 |
| CAP-3 | Recherche documentaire par mots puis par sens | E03, E04 | OKR-1 |
| CAP-4 | Réponses documentaires et résumés | E04 | OKR-1, OKR-2 |
| CAP-5 | Historique des recherches et conversations | E05, E04 | OKR-2 |

## Invariants

- **INV-1 — Accès protégé :** Le système shall refuser les fonctions et contenus internes aux personnes sans session valide.
- **INV-2 — Isolation avant multi-équipes :** Avant tout usage multi-équipes, l’équipe doit vérifier que les utilisateurs d’une équipe ne peuvent pas accéder aux contenus d’une autre équipe.
- **INV-3 — Réponses sourcées :** Quand l’assistant répond à une question documentaire, le système shall afficher les sources utilisées.
- **INV-4 — Pas de réponse sans preuve :** IF aucun passage pertinent n’existe, THEN l’assistant shall signaler l’information absente et éviter de présenter une supposition comme un fait.
- **INV-5 — Historique privé :** Chaque compte shall consulter uniquement ses recherches et conversations.
- **INV-RES-1 — Espace privé :** Chaque compte shall consulter et gérer uniquement les ressources de son espace.

## Done when

- Une personne peut créer un compte, se connecter, atteindre le tableau de bord et rester bloquée hors des pages internes sans session.
- Une personne connectée peut ajouter, consulter, renommer et retirer des fichiers `.txt`, `.md` et PDF texte.
- Avant les fonctions IA, l’ajout de ressource, la recherche par mots et l’historique de recherche fonctionnent ensemble.
- Après les sprints IA, l’assistant cite des passages des ressources ; sur les jeux figés du PRD, il atteint au moins les seuils acceptables d’OKR-1.
- Les recherches et conversations restent consultables après rechargement, avec respect de INV-5.

## Boundaries

- Non-goal : OCR, synchronisation Drive/Notion/Slack, rôles avancés, SSO, agents qui agissent sur des services externes, édition collaborative et tableaux de suivi avancés.
- Non-goal : séparation multi-équipes ; l’isolation doit être revue avant des données confidentielles ou un usage multi-équipes.
- Touch point : Next.js et clients Supabase déjà présents — owner E01.
- Touch point : Supabase Storage et PostgreSQL/pgvector — owner E02 pour les fichiers, E04 pour passages et vecteurs.
- Touch point : Gemini — owner E04.

## References

- prd — `../nexamind-ai/prd-nexamind-ai.md`
- ux — `../../docs/EXPERIENCE.md`, `../../docs/DESIGN.md`
- architecture — `../../docs/architecture-technique.md`
- existing implementation — `../plan-supabase-client-integration.md`

## Notes

- Decision: 2026-12-28 — garder les identifiants E01–E05 du PRD ; placer E05 avant E04 pour que l’épic RAG/IA soit le dernier.
- Decision: 2026-12-28 — le sprint 1 commence par l’accès et une page NexaMind visible, conformément à la demande ; le projet Next.js et les clients Supabase existent déjà.
- Decision: 2026-12-28 — le premier écran visible est une page d’accueil publique simple avec accès à la connexion et à l’inscription ; le tableau de bord reste protégé.
- Decision: 2026-12-28 — la recherche standard reste une recherche par mots-clés ; la recherche sémantique est ajoutée dans l’épic RAG/IA afin que l’application standard fonctionne sans IA.
- Decision: 2026-12-28 — E05 couvre l’historique des recherches avant l’IA ; E04 enregistre et affiche l’historique des conversations une fois l’assistant livré.
- Decision: 2026-12-28 — « Organiser » signifie renommer ou retirer une ressource ; dossiers et catégories restent hors MVP.
- Decision: 2026-12-28 — les fins de sprint sont des versions montrables dans le navigateur local ; aucun hébergement public n’est exigé par le MVP.
- Decision: 2026-12-28 — paramètres RAG par défaut acceptés : fichier 10 Mio, `gemini-embedding-001`/768 dimensions, `gemini-3.5-flash-lite`, passages 700/100 tokens, maximum 5 passages et seuil calibré sur le jeu d’essai.
- Decision: 2026-12-28 — le retrait confirmé supprime le fichier et ses passages/vecteurs ; les citations gardent titre/extrait avec indication de retrait et les anciens résultats sont indiqués indisponibles.
- Decision: 2026-12-28 — le demandeur retient le découpage de `docs/epics.md` à 26 stories ; les tickets et plans BMAD doivent rester alignés sur cette liste.
- Decision: 2026-12-29 — un espace privé par compte remplace l’espace commun de démonstration ; ressources, recherches et conversations sont privées.
- Decision: 2026-12-29 — les dossiers, à un seul niveau, entrent dans le MVP ; ils remplacent la décision du 2026-12-28 qui les excluait et ajoutent E02-S6 et E02-S7 (28 stories).
- Decision: 2026-12-29 — pour terminer l’E02, le demandeur demande la mise à jour des documents et le contenu du jeu de démonstration : ajout de E02-S8 et E02-S9 (30 stories). Les versions précédentes ne sont pas conservées.
- Decision: 2026-12-28 — le jeu synthétique de 10 questions avec preuve et 5 questions sans réponse dans `docs/jeu-essai-rag.md` est validé par le demandeur ; aucun résultat n’est mesuré avant l’exécution sur une application construite.
- Décision de découpage: les fonctions IA sont réunies dans le dernier epic E04, avec les sprints dans l’ordre préparation des données, recherche des passages, réponses et sources, puis qualité et garde-fous.
