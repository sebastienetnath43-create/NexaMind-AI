# Suivi — Étape 5 : recherche par le sens

**État : terminée ; vérifiée par le demandeur sur le vrai Supabase le 2026-12-29.** Cette étape couvre les sprints 5 et 6.

| Story | État | Fichiers |
|---|---|---|
| E04-S2 — Découper en passages | Terminée ; nombre affiché dans le détail du document | Migration de l’étape 4, `ressources/[id]/page.tsx` |
| E04-S11 — Indexer les passages | Terminée ; reprise sans doublon | `src/lib/gemini.ts`, `ressources/actions.ts`, `index-document.ts` |
| E04-S3 — Rechercher par sens | Terminée | `supabase/migrations/20261229180000_semantic_search.sql` |
| E04-S12 — Combiner mots et sens | Terminée ; fusion par rang, sans doublon | Même migration |
| E04-S4 — Écarter les passages éloignés | Terminée ; seuil 0,63 | `src/lib/search.ts` |

## Choix

- Modèle `gemini-embedding-001`, 768 dimensions. `gemini-embedding-2`, plus récent, n’a pas fait mieux sur le jeu d’essai.
- « À indexer » : document trouvable par ses mots, pas encore par le sens. « Prêt » : les deux.
- Lots de 20 passages. Une limite ou une panne de Gemini garde le travail fait ; la personne relance.
- Si Gemini ne répond pas pendant une recherche, la recherche par mots continue et l’écran le signale.
- Pas d’index vectoriel : la comparaison directe suffit pour un espace privé et ne manque aucun résultat.

## Calibration du seuil (2026-12-29, textes fictifs)

| Cas | Score |
|---|---|
| 18 questions et reformulations, documents courts : bon document | 0,661 à 0,823, toujours premier |
| 5 questions, information noyée dans un passage d’environ 1 500 caractères | 0,635 à 0,677 |
| Sujets sans rapport | 0,614 au plus |
| 5 questions sans réponse, mais proches du corpus | 0,615 à 0,714 |

Le seuil écarte les sujets sans rapport. Il ne suffit pas à repérer une information absente d’un document proche du sujet : l’assistant devra le vérifier à l’étape 6.

## Vérifications réalisées

- Tests, lint et build réussis.
- Parcours dans Edge avec le vrai Gemini, les documents fictifs et un faux Supabase local : bon document en tête pour 10 questions sur 10, aucun résultat pour 3 sujets hors corpus, reprise après une panne.

## Vérifié par le demandeur sur le vrai Supabase

- [x] Exécuter `20261229180000_semantic_search.sql`.
- [x] Indexer `Sécheresse_hivernale.pdf`, puis le retrouver avec « manque d’eau en hiver ».
- [x] Ajouter un document : il doit passer à « Prêt ».

## Mise à jour — plafonds journaliers (2026-12-29)

Demandés par le demandeur avant l’assistant IA, pour appliquer AD-6 (limites d’usage explicites).

- Par compte et par jour (heure de Paris) : 100 recherches par le sens, 500 passages indexés. Ce sont des valeurs de départ, modifiables dans la table `usage_limits`.
- Au-delà : la recherche continue par mots ; l’indexation s’arrête, garde le travail fait et reprend le lendemain.
- Une demande est comptée avant l’appel : un échec de Gemini compte aussi.
- Si le compteur ne répond pas, Gemini n’est pas appelé.
- Fichiers : `supabase/migrations/20261229210000_daily_limits.sql`, `src/lib/usage.ts`, `recherche/actions.ts`, `ressources/actions.ts`.

### Validation du demandeur (2026-12-29)

- [x] `20261229210000_daily_limits.sql` exécutée avec succès sur le vrai Supabase.
- [x] Lot revérifié dans le navigateur (confirmation globale).
- L’essai avec le plafond à 0 n’a pas été confirmé séparément ; ce cas est couvert par les tests automatiques.

## Clôture des stories (2026-12-29)

**Terminées :** E04-S2, E04-S11, E04-S3, E04-S12 et E04-S4.

Le demandeur confirme : « Tous les critères d’acceptation des stories du sprint sont vérifiés et fonctionnent. »
