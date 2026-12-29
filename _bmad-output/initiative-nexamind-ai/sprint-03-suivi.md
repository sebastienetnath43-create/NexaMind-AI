# Suivi — Étape 3 : texte des documents et gestion des ressources

**État : terminée ; critères confirmés par le demandeur le 2026-12-29 ; extraction d’un PDF vérifiée sur le vrai Supabase par la personne le 2026-12-28.**

**Décision du demandeur (2026-12-28) :** l’extraction du texte (E04-S1, prévue au sprint 5) est avancée ici, car la recherche par mots-clés (E03-S1) a besoin de documents « Prêts ». L’écran de nouveau mot de passe, reporté au sprint 1, est ajouté. Le découpage et les vecteurs restent à l’étape 5.

| Story | État | Fichiers |
|---|---|---|
| E04-S1 — Préparer le texte | Terminée, avec reprise après échec | `src/lib/document-text.ts`, `src/app/(workspace)/ressources/actions.ts` |
| E02-S4 — Renommer | Terminée ; l’extension est conservée | `resource-actions.tsx`, `src/lib/resources.ts` |
| E02-S5 — Retirer | Terminée ; passages et anciens résultats traités à l’étape 4, citations reportées au sprint 7 | `resource-actions.tsx`, `actions.ts` |
| E01-S5 — Nouveau mot de passe | Terminée | `src/app/nouveau-mot-de-passe/page.tsx` |

**Décision du demandeur (2026-12-29) :** un espace privé par compte remplace l’espace commun. La migration `20261229120000_private_spaces.sql` crée les espaces et rattache les documents existants à leur auteur.

## Vérifications réalisées

- Tests, lint et build réussis.
- Parcours complet dans Edge avec un faux Supabase local : ajout MD et PDF, PDF illisible, reprise, renommage, retrait, largeur mobile, nouveau mot de passe.

## À vérifier sur le vrai Supabase

- [x] Clé serveur renseignée ; un PDF passe de « En cours » à « Prêt » et son texte s’affiche.
- Renommer et retirer un document.
- Autoriser l’adresse `/nouveau-mot-de-passe` dans les redirections Supabase Auth, puis essayer un lien reçu par e-mail.
- [x] `20261229120000_private_spaces.sql` exécutée ; l’accueil d’un second compte n’affiche aucun document (2026-12-29).

## Mise à jour — relecture du code (2026-12-29)

| Story | Correction | Commit |
|---|---|---|
| E04-S1 — Préparer le texte | Une seconde préparation n’efface plus l’indexation | `ef0410b` |
| E04-S1 — Préparer le texte | Tests de la préparation complétés | `f7e3b8d` |

### Vérifications réalisées

- Tests (240), lint, types et build réussis.
- Correction couverte par des tests, sans contrôle à l’écran.

### Validation du demandeur (2026-12-29)

Confirmation globale : « je valide ». Le détail de chaque essai n’a pas été précisé ; aucun essai propre à cette correction n’avait été proposé.

## Clôture des stories (2026-12-29)

**Terminées :** E02-S4, E02-S5 et E04-S1.

Le demandeur confirme : « Tous les critères d’acceptation des stories du sprint sont vérifiés et fonctionnent. »

**Reporté au sprint 7 :** le critère d’E02-S5 sur les citations de l’assistant (garder l’extrait avec une indication de retrait). Il ne peut pas être vérifié avant que l’assistant existe. **Fait et vérifié le 2026-12-29**, voir `sprint-06-suivi.md`.
