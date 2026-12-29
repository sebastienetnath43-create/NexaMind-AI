# Suivi — Étape 7 : conversations, résumé et démonstration

**État : terminé ; vérifié sur le vrai Supabase et validé par le demandeur le 2026-12-29.**

| Story | État | Fichiers |
|---|---|---|
| E04-S6 — Reprendre et poursuivre une conversation | Terminée | `supabase/migrations/20261231090000_conversations.sql`, `src/lib/assistant.ts`, `src/app/(workspace)/assistant/`, `historique/page.tsx` |
| E04-S7 — Résumer un document | Terminée | `src/lib/summary.ts`, `ressources/summary-action.ts`, `ressources/summary-card.tsx` |
| E04-S9 — Reprendre après une panne (suite : le résumé) | Terminée | `ressources/summary-card.tsx` |
| E02-S9 — Démonstration (suite : bouton de chargement) | Terminée | `src/lib/demo.ts`, `ressources/demo-action.ts`, `ressources/demo-loader.tsx` |

E04-S10 (mesure de qualité, séquence 13) : terminée le 2026-12-29, voir la section « Mesure de qualité ». Reste la mise en ligne (séquence 12).

## Choix

- Une question complémentaire est cherchée deux fois : seule, puis à la suite des deux questions précédentes. Gemini reçoit aussi les trois derniers échanges, pour comprendre le sujet seulement. Les preuves viennent toujours des documents. Une question demande toujours deux appels à Gemini au plus.
- L’historique réunit conversations et recherches, par jour : au plus les 50 dernières de chaque.
- Le résumé est affiché sans être enregistré, comme prévu dans l’architecture. Plafond : 20 par compte et par jour, modifiable dans `usage_limits`. Au-delà de 100 000 caractères, seul le début du document est résumé et l’écran le dit.
- Contrairement aux réponses de l’assistant, le résumé n’a pas de contrôle automatique mot à mot : l’écran invite à vérifier le document.
- Le bouton de démonstration n’ajoute que les documents fictifs absents, repérés par leur nom, et termine ceux qui ne sont pas prêts.
- Observation du lot précédent reprise : une question qui contient le nom complet d’un document, sans son extension, retrouve ses passages. Les noms de dossiers ne sont pas pris en compte.

## Vérifications réalisées

- 340 tests, lint, types et build réussis. Aucune nouvelle table : l’isolation est complétée pour la suite d’une conversation, sa date et le nouveau plafond.
- Parcours dans Edge avec le vrai Gemini (environ 14 appels), les documents fictifs et un faux Supabase local : démonstration chargée puis reprise après un arrêt sans doublon, résumé de D2 (30 euros, reçu, date du 10), question complémentaire, changement de sujet, rechargement, historique, refus d’un second compte, plafonds atteints, document retiré, largeur mobile.
- Relecture faite par l’agent lui-même, sans relecteur indépendant.

## Vérifié par le demandeur sur le vrai Supabase

- [x] Exécuter `20261231090000_conversations.sql` (2026-12-29).
- [x] Charger la démonstration.
- [x] Résumer `D2-remboursements.md`.
- [x] Poser une question, une question complémentaire, puis changer de sujet : réponses et sources conformes (2026-12-29). Gemini a été surchargé une fois (503) ; « Réessayer » a donné la réponse.
- [x] Recharger, puis reprendre la conversation depuis l’historique ; répéter jusqu’à cinq conversations.
- [x] Couper la connexion pendant une question et un résumé, puis réessayer.
- [x] Avec un second compte : historique séparé, conversation introuvable, et aucun document du premier compte cité par l’assistant.

Le demandeur confirme : « J’ai fait les tests de 1 à 6. Tout est bon. » La coupure pendant une question est aussi montrée par ses captures : question gardée, puis un seul échange après « Réessayer ».

## Corrections — 2026-12-29

**État : terminé, essayé et validé par le demandeur le 2026-12-29.** Aucune migration.

| Observation | Correction | Fichiers |
|---|---|---|
| Page restée sur « Chargement de votre espace… » (E03-S2, E05-S2) | Une demande à Supabase sans réponse est abandonnée après 10 secondes (60 pour un fichier) ; l’écran propose de réessayer. Après 15 secondes d’attente, l’écran de chargement propose de recharger la page. | `src/lib/supabase/timed-fetch.ts`, `workspace-loading.tsx` |
| Extrait de PDF qui mélange deux phrases (E04-S1) | Les blocs enregistrés sans suivre leur place, comme dans une affiche, sont relus de haut en bas ; les colonnes enregistrées ligne par ligne sont remises dans l’ordre. | `src/lib/pdf-columns.ts`, `src/lib/document-text.ts` |
| La mise en page d’un PDF n’est pas visible dans l’application (E02-S3) | Bouton « Voir le PDF d’origine », qui ouvre le fichier dans un nouvel onglet par un lien temporaire de 5 minutes, et phrase expliquant la limite du texte affiché. | `ressources/[id]/original/route.ts`, `ressources/[id]/page.tsx` |

- Chargement : défaut reproduit avec un faux Supabase muet (toujours bloqué après 45 secondes), puis corrigé (réponse en 10 secondes). C’est la cause probable de l’observation, sans preuve que ce soit celle du jour.
- PDF : dans `Sécheresse_hivernale.pdf`, indiqué par le demandeur, « 64 % » est enregistré avant le titre placé au-dessus, ce qui coupait la phrase. La première correction (colonnes) ne traitait pas ce cas ; la seconde le corrige, vérifiée en lisant ce fichier. `bulletin-deux-colonnes.pdf` sert d’essai pour les colonnes.
- Un document déjà ajouté garde son ancien texte : utiliser « Mettre à jour » avec le même fichier, puis l’indexer.
- 358 tests, lint, types et build réussis. Aucun appel à Gemini.

Vérifié par le demandeur sur le vrai Supabase :

- [x] Couper le Wi-Fi, ouvrir l’historique : un message remplace le chargement, puis la page revient avec le Wi-Fi.
- [x] Ajouter `bulletin-deux-colonnes.pdf` : la colonne de gauche est lue avant celle de droite.
- [x] « Voir le PDF d’origine » ouvre le fichier avec ses deux colonnes.
- [x] Mettre à jour `Sécheresse_hivernale.pdf` et relire l’extrait concerné.

## Corrections après relecture indépendante — 2026-12-29

**État : terminé et validé par le demandeur le 2026-12-29.**

Une relecture du commit 4cf8ec9, faite après sa validation, a trouvé 10 défauts. Deux plans les traitent, chacun relu à son tour : `plan-corrections-relecture-pdf-delais.md` et `plan-echec-indexation-visible.md`.

| Sujet | Correction | Fichiers |
|---|---|---|
| Tableaux, blocs côte à côte, textes tournés et exposants abîmés dans certains PDF (E04-S1) | L’ordre du fichier est gardé, sauf quand il est clairement faux | `src/lib/pdf-columns.ts`, `src/lib/document-text.ts` |
| Délais différents de ceux annoncés (E03-S2) | 10 secondes en tout, 60 pour le texte complet d’un document ; session vérifiée en 10 secondes | `src/lib/supabase/timed-fetch.ts`, `proxy.ts`, `server.ts` |
| Échec d’indexation oublié au rechargement (E04-S11) | État « Indexation échouée » et bouton « Réessayer » | `ressources/actions.ts`, `src/lib/resources.ts`, pages des ressources et accueil |

- Migration `20261231120000_index_failures.sql` : à exécuter avant d’ouvrir la nouvelle version, sinon l’accueil et les ressources affichent une erreur.
- Un PDF avec des tableaux ajouté depuis 4cf8ec9 garde son ancien texte : utiliser « Mettre à jour ».
- 393 tests, lint, types et build réussis. Aucun appel à Gemini.
- Défauts reportés : `deferred-work.md`.

À vérifier par le demandeur sur le vrai Supabase :

- [x] Exécuter la migration, puis ouvrir les ressources (captures du 2026-12-29).
- [x] Limite d’indexation mise à 0 : message de limite et « Indexation échouée » dans la liste ; limite remise à 500, puis document « Prêt » (captures). L’essai a montré l’étiquette qui recouvrait « Ranger » : corrigé dans `src/app/globals.css`.
- [x] « Indexation échouée » vue aussi sur l’accueil (réponse du demandeur).
- [x] Ajouter `tableau-regles.pdf`, puis le retirer : chaque ligne garde ses informations (« il me semble que tout est bon »).

## E04-S10 — Mesure de qualité — 2026-12-29

**État : terminée sur décision du demandeur le 2026-12-29.**

- 10/10 réponses appuyées, 5/5 refus corrects, 10/10 sources vérifiées : cible atteinte. Rapport : `docs/jeu-essai-rag.md`.
- Les 15 jugements ont été proposés à partir des captures, puis validés par le demandeur, qui a ouvert les sources.
- Contrôle rapide `tests-ia.md` : 10/10. Le second compte, avec D1 seulement, n’obtient rien des documents du premier.
- Gemini a été surchargé pendant les essais ; les questions ont été relancées, numéros non relevés.

## Corrections après relecture du code IA — 2026-12-29

**État : terminé et essayé par le demandeur le 2026-12-29.** Aucune clé exposée et aucun accès aux passages d’un autre compte trouvés.

| Story | Correction | Commit |
|---|---|---|
| E04-S5, E04-S8 | Chaque nombre écrit en chiffres dans une réponse doit être dans les passages cités, le nom du document ou la question | `ac97087` |
| E04-S11 | Les vecteurs d’un fichier remplacé entre-temps sont refusés | `deac7d9` |
| E04-S5 | Une citation faite seulement de petits mots est refusée | `d072224` |
| E04-S4, E04-S8 | Un nom de document d’un seul mot ne contourne plus le seuil | `c1eb2c5` |
| E04-S5 | Un mot composé coupé en fin de ligne est retrouvé | `c6acf89` |
| E04-S6 | Les anciennes questions envoyées à Gemini sont limitées à 500 caractères | `c644370` |
| E04-S7 | Sept points au plus dans un résumé, imposés par le code | `bfba6e0` |
| E04-S4, S5, S7, S11 | Tests de la clé du serveur, des plafonds, du seuil et de la longueur | `fd7e786` |

- [x] Migrations `20261231150000_index_expected_file.sql` et `20261231180000_named_documents.sql` exécutées.
- [x] `Notes.txt` ajouté : « Prêt » ; « Quel est le prix des notes de musique ? » : information absente (captures). Document retiré ensuite.
- [x] 15 questions reposées : 10/10 bonnes réponses, 5/5 refus, aucun message d’erreur (réponse du demandeur). Le plafond de 50 questions par jour a été atteint pendant l’essai.
- Limites : une erreur sans nombre, ou un mauvais nombre présent ailleurs dans le passage cité, peut encore passer ; un calcul juste peut être refusé.

## Observations traitées

- Fait avant la mesure (capture du 2026-12-29, D1 à D5 seulement) : retirer du compte de test `salles-consigne-cachee.md`, `guide-accueil.md` et `Sécheresse_hivernale.pdf`. `remboursements.txt` n’est plus dans la liste (capture du 2026-12-29).
