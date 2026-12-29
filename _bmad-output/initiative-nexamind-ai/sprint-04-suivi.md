# Suivi — Étape 4 : recherche par mots-clés et historique privé

**État : terminée ; vérifiée par le demandeur sur le vrai Supabase le 2026-12-29.**

| Story | État | Fichiers |
|---|---|---|
| E03-S1 — Rechercher par mots-clés | Terminée | `src/app/(workspace)/recherche/`, `src/lib/search.ts` |
| E03-S2 — Comprendre les résultats | Terminée : extrait, aucun résultat, erreur avec requête conservée | `recherche/search-form.tsx`, `recherche/[id]/page.tsx` |
| E05-S1 — Enregistrer une recherche | Terminée | `supabase/migrations/20261229150000_search_history.sql` |
| E05-S2 — Reprendre une recherche | Terminée | `src/app/(workspace)/historique/page.tsx` |
| E02-S5 — Retirer (suite) | Passages supprimés ; ancien résultat signalé indisponible | Même migration |

## Choix

- Un document correspond s’il contient tous les mots, dans son nom ou son texte. Les accents, les pluriels et les mots courants sont ignorés. 20 résultats au maximum.
- La base découpe le texte en passages de 2 800 caractères, avec un recouvrement de 400, car PostgreSQL limite l’index d’un texte à 1 Mo. L’étape 5 ajoutera les vecteurs à ces passages.
- Ouvrir une ancienne recherche montre les résultats enregistrés ; « Rechercher » la relance.
- Retirer un document efface ses extraits de l’historique ; seul son nom reste. Les citations de l’assistant seront traitées à l’étape 6.

## Vérifications réalisées

- Tests, lint et build réussis, dont la séparation de deux comptes et un texte de 10 Mo.
- Parcours complet dans Edge avec un faux Supabase local exécutant les vraies migrations, largeur mobile comprise.

## Vérifié par le demandeur sur le vrai Supabase

- [x] Exécuter `20261229150000_search_history.sql`.
- [x] Rechercher un mot de `Sécheresse_hivernale.pdf`, ouvrir le résultat, puis le retrouver dans l’historique après rechargement.
- [x] Avec un second compte : aucun résultat pour ce mot et historique séparé.

## Mise à jour — relecture du code (2026-12-29)

| Story | Correction | Commit |
|---|---|---|
| E03-S1 — Rechercher par mots-clés | Un document se retrouve par son nom complet, avec tirets et extension | `586edd7` |

### Vérifications réalisées

- Tests (240), lint, types et build réussis.
- Migration `20261230090000_search_compound_words.sql` testée sur une base locale. Elle remplace la fonction de recherche, sans nouvelle table.

### Validation du demandeur (2026-12-29)

- [x] `20261230090000_search_compound_words.sql` exécutée avec succès sur le vrai Supabase.
- [x] Lot validé (confirmation globale).
- [x] Recherche de `D2-remboursements.md` essayée dans l’application : conforme.

## Clôture des stories (2026-12-29)

**Terminées :** E03-S1, E03-S2, E05-S1 et E05-S2.

Le demandeur confirme : « Tous les critères d’acceptation des stories du sprint sont vérifiés et fonctionnent. »
