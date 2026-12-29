# Contrôle de préparation à la réalisation — NexaMind AI

Mise à jour : 28 décembre 2026  
Périmètre : contrôle documentaire seulement. Aucun code n’a été modifié. Les fonctionnalités décrites ne sont pas déclarées construites ou testées.

## Décision

**PRÊT À CONSTRUIRE.** Les blocages documentaires sont levés : parcours UX, paramètres par défaut, règle de retrait et jeu synthétique d’évaluation ont été validés par le demandeur. Cela signifie que les stories peuvent être réalisées ; aucun parcours fonctionnel n’est déclaré construit ou testé. Les résultats d’E04-S10 ne pourront être déclarés qu’après exécution sur l’application construite.

Le workflow `bmad-check-implementation-readiness` n’est pas installé sous ce nom dans `_bmad` ou `.agents/skills`. Le workflow `bmad-sprint-planning` n’y est pas installé non plus. Aucun workflow ou commande équivalente n’a été inventé ou exécuté. Le suivi manuel du premier sprint est préparé dans `_bmad-output/initiative-nexamind-ai/sprint-01-suivi.md` à partir des stories approuvées.

## Documents contrôlés

| Document | Statut observé / usage |
|---|---|
| `_bmad-output/nexamind-ai/prd-nexamind-ai.md` | `status: final`, version 1.5.0 ; base des capacités, règles et OKR. |
| `docs/EXPERIENCE.md` | Parcours/écrans validés par le demandeur le 28 décembre 2026 pour le périmètre MVP indiqué. |
| `docs/DESIGN.md` | Direction visuelle de référence ; palette dite validée, mais pas de validation globale consignée. |
| `docs/architecture-technique.md` | `status: final`, version 1.0.0 ; accès, données, flux, paramètres par défaut acceptés et suppression. |
| `docs/epics.md` | Découpage retenu à 26 stories, aligné avec les tickets et plans. |
| `_bmad-output/initiative-nexamind-ai/tickets/` | 5 epics et 26 stories avec exigences, dépendances et vérifications ; frontmatter `refined: true`, sans champ d’approbation humaine individuelle explicite. Le découpage et les corrections ont été approuvés par le demandeur dans la conversation. |
| `_bmad-output/initiative-nexamind-ai/initiative-nexamind-ai.md` | Capacités, invariants et décisions retenues. |
| `_bmad-output/initiative-nexamind-ai/plan-sprints.md`, `SPRINTS.md` | Plans alignés sur 26 stories et 8 sprints ; planification documentaire, pas preuve d’implémentation. |
| `docs/jeu-essai-rag.md` | Jeu synthétique de 5 documents, 10 questions avec preuve et 5 sans réponse ; contenu validé par le demandeur le 28 décembre 2026 ; aucun résultat mesuré. |
| `_bmad-output/initiative-nexamind-ai/sprint-01-suivi.md` | Suivi manuel proposé pour les 5 stories du premier sprint ; toutes sont encore « À faire ». |
| `_bmad-output/plan-supabase-client-integration.md` | `status: built` pour le socle client Supabase seulement ; ce statut ne prouve pas les parcours de l’application. |
| `docs/note-de-cadrage.md` | Source amont citée dans le PRD. |
| `docs/maquettes/*.html` | Maquettes statiques ; elles ne prouvent pas le fonctionnement des écrans. |

Aucun schéma SQL/migrations n’a été trouvé. L’architecture définit maintenant une matrice précise des droits : ressources/fichiers partagés entre sessions valides, historiques et conversations privés à leur propriétaire, refus des accès anonymes et contrôles supplémentaires si une action utilise une clé privilégiée. Les politiques RLS/Storage seront matérialisées pendant les stories de persistance et vérifiées avec deux comptes.

## Cohérence et couverture des exigences

« Couvert » signifie qu’une story et des critères existent dans les documents. Cela ne signifie jamais que la fonctionnalité est développée ou vérifiée dans l’application.

| Exigence | Story associée | Critères de vérification | État | Document de référence |
|---|---|---|---|---|
| Compte, connexion, récupération et accès protégé (CAP-1) | E01-S1 à S5 | Parcours valides et invalides, confirmation concordante, comportement selon le réglage de confirmation Supabase, refus sans session, expiration et récupération sans révéler l’existence du compte | **Couvert** ; E01-S1 n’englobe plus le socle Supabase déjà décrit séparément | PRD ; EXPERIENCE ; epic E01 et tickets |
| Tableau de bord et parcours | E01-S3 | Session valide, refus déconnecté, raccourcis/éléments récents, états vides et affichage mobile | **Couvert**, avec dépendance sur les données des epics suivants | EXPERIENCE § Accueil ; E01-S3 |
| Ressources, formats, consultation et erreurs | E02-S1 à S3 ; E04-S1 | Formats acceptés/refusés, liste vide, contenu et états ; taille max approuvée à 10 Mio | **Couvert** | PRD ; EXPERIENCE ; architecture ; E02/E04 |
| Organisation et retrait | E02-S4 et S5 | Renommage valide/invalide ; confirmation/annulation ; suppression du fichier et passages ; copies de citations préservées et résultats historiques signalés indisponibles | **Couvert**, règle de retrait approuvée et ajoutée à l’architecture/story | EXPERIENCE ; architecture ; E02-S4/S5 |
| Recherche par mots | E03-S1 et S2 | Correspondance, extrait, requête vide, aucun résultat, panne/reprise ; refus sans session | **Couvert** | EXPERIENCE ; epic E03 et tickets |
| Recherche sémantique et hybride | E04-S3, S12 et S4 | Reformulation, fusion sans doublon, hors sujet rejeté, ressources non prêtes exclues | **Couvert** ; paramètres par défaut acceptés, seuil calibré sur le jeu | Architecture AD-7 ; E04-S3/S4/S12 |
| Historique des recherches | E05-S1 et S2 | Persistance, ordre, reprise, confidentialité par compte et refus sans session | **Couvert** | PRD INV-5 ; EXPERIENCE ; E05 |
| Extraction, découpage et vectorisation | E04-S1, S2 et S11 | Extraction, passages ordonnés, texte vide, indexation, état prêt/échec, relance sans doublons, refus sans session | **Découpage harmonisé** ; paramètres approuvés : embeddings 768 dimensions, passages 700/100 tokens | Architecture AD-2/AD-6 ; E04-S1/S2/S11 |
| Réponses sourcées et absence de preuve | E04-S5, S4 et S8 | Réponse depuis les passages, sources ouvrables, refus sans preuve, aucune affirmation inventée | **Couvert en critères** ; le jeu validé permettra la mesure après construction | PRD INV-3/4 ; EXPERIENCE ; E04 |
| Résumé | E04-S7 | Pour D2 : plafond de 30 euros, reçu obligatoire et échéance du 10 présents ; pas de contradiction ni d’information externe ; résultat distinct et reprise sur erreur | **Couvert par un critère vérifiable** | PRD ; EXPERIENCE ; E04-S7 ; D2 dans le jeu validé |
| Erreurs et autorisations | E01-S2 à S5, E02, E03, E04, E05 | Échecs d’entrée/service, absence de résultat, panne IA, doublon, session expirée ; RLS partagé pour les ressources et privé pour l’historique | **Règles et critères couverts** ; les politiques SQL/Storage et leurs preuves seront livrées dans les stories de persistance | EXPERIENCE ; matrice d’accès architecture ; tickets |
| Évaluation RAG | E04-S10 | 10 cas répondus + sources contrôlées ; 5 cas sans réponse ; seuils acceptables 7/10 et 4/5, cibles 9/10 et 5/5 | **Prêt à réaliser** ; jeu validé, aucun résultat d’application n’existe encore | PRD OKR-1 ; E04-S10 ; `docs/jeu-essai-rag.md` |

### Vérification du découpage

Les fichiers story présents sont au nombre de **26** : E01-S1 à S5, E02-S1 à S5, E03-S1 à S2, E04-S1 à S12 et E05-S1 à S2. Les stories de récupération de compte, d’indexation distincte et de recherche hybride ont chacune un ticket, une couverture d’exigence et une place au plan.

`INV-2` garde dans le PRD le sens « isolation avant multi-équipes ». Le partage des ressources de démonstration porte `INV-RES-1`. Les stories de ressources, recherche, historique et RAG précisent qu’une session absente ou expirée est refusée ; E01-S3 couvre la fermeture des pages internes. Création, connexion et récupération restent accessibles sans session par conception.

## Améliorations non bloquantes

- Consigner la validation formelle de `docs/DESIGN.md` et des tickets ; leur présence ou `refined: true` n’est pas une approbation par elle-même. La validation UX de `docs/EXPERIENCE.md` est maintenant consignée.
- Consigner la validation globale du système visuel dans `docs/DESIGN.md` ; la palette est déjà signalée comme validée, mais aucun statut global n’est indiqué. Les tickets n’ont pas de champ natif de validation individuelle ; leur périmètre et corrections sont retenus collectivement. Ces traces restent des améliorations documentaires, pas des blocages de réalisation.
- Les maquettes HTML restent statiques et ne prouvent aucun parcours fonctionnel.

## Ordre de réalisation et dépendances

1. **E01-S1 — Première page NexaMind** : prête isolément, sans dépendance ; nom, liens, destinations et lisibilité mobile.
2. E01-S2 inscription → E01-S4 connexion → E01-S5 récupération et E01-S3 tableau de bord ; S5 et S3 n’ont pas de dépendance entre elles.
3. E02-S1 ajout → E02-S2 liste → E02-S3 détail → E02-S4 renommage → E02-S5 retrait.
4. E03-S1 recherche mots → E03-S2 états → E05-S1 enregistrement → E05-S2 reprise.
5. E04-S1 extraction → E04-S2 découpage → E04-S11 vectorisation.
6. E04-S3 recherche sémantique → E04-S12 fusion hybride → E04-S4 filtre de pertinence.
7. E04-S5 réponse sourcée → E04-S6 reprise de conversation et E04-S7 résumé ; E04-S8 absence de preuve et E04-S9 panne/reprise.
8. E04-S10 mesure les seuils sur l’application construite avec le jeu validé ; aucun résultat n’est présumé avant cette exécution.

## Première story prête, sans développement

**E01-S1 — Première page NexaMind**, `_bmad-output/initiative-nexamind-ai/tickets/epic-acces-tableau-de-bord/tickets/story-page-depart-nexamind.md`. Vérifications : nom et deux accès visibles, liens vers les bons écrans, lisibilité sur mobile. Aucun prérequis. Cette story est prête à planifier ; elle n’est ni construite ni testée.

## Validations consignées

- Parcours et écrans MVP : `docs/EXPERIENCE.md`, validés le 28 décembre 2026.
- Paramètres RAG par défaut et comportement de retrait : `docs/architecture-technique.md`, acceptés le 28 décembre 2026.
- Corpus synthétique et 15 cas d’évaluation : `docs/jeu-essai-rag.md`, validés le 28 décembre 2026.
- Découpage de 26 stories : `docs/epics.md` et tickets BMAD, retenu le 28 décembre 2026.

Aucune fonctionnalité n’est déclarée terminée. Les critères de stories et le jeu servent à guider et mesurer le travail futur.

