# Journal du projet NexaMind AI

Une entrée par lot validé, la plus récente en premier. Le détail est dans les fichiers `sprint-0X-suivi.md` ; les lots antérieurs au 29 décembre 2026 au soir sont dans ces suivis et dans l’historique Git.

## 2026-12-29 — Relecture du code de l’assistant IA et corrections

- **Fait :** relecture des stories E04 par quatre relecteurs indépendants ; 7 corrections et un ajout de tests, sans nouvelle fonctionnalité. La plus importante : une réponse dont un nombre n’est pas dans ses sources n’est plus affichée (E04-S5, E04-S8).
- **Base de données :** `20261231150000_index_expected_file.sql` et `20261231180000_named_documents.sql` exécutées par le demandeur.
- **Vérifié :** 415 tests, lint, types et build réussis ; aucune clé dans les fichiers envoyés au navigateur. Indexation, refus hors sujet et 15 questions du jeu d’essai repris par le demandeur : 10/10 bonnes réponses et 5/5 refus, sans message d’erreur.
- **Laissé de côté :** pas de plafond Gemini commun à tous les comptes, à revoir avant une ouverture au public ; effet d’un PDF très lourd non mesuré.
- **Suite :** mise en ligne (séquence 12).

## 2026-12-29 — Mesure de qualité de l’assistant

- **Fait :** les 15 questions du jeu d’essai posées et jugées (E04-S10). 30 stories sur 30.
- **Base de données :** aucune migration.
- **Vérifié :** 10/10 réponses appuyées et 5/5 refus corrects, cible atteinte ; `tests-ia.md` à 10/10 avec deux comptes, sans fuite ; 393 tests réussis.
- **Limite :** le seuil 0,63 a été réglé avec ce même jeu ; la qualité sur d’autres documents n’est pas mesurée.
- **Suite :** mise en ligne (séquence 12).

## 2026-12-29 — Corrections après relecture indépendante

- **Fait :** PDF avec tableaux ou blocs côte à côte mieux lus, délais conformes, échec d’indexation visible après un rechargement.
- **Base de données :** `20261231120000_index_failures.sql` exécutée par le demandeur.
- **Vérifié :** 393 tests, lint, types et build réussis ; deux relectures indépendantes triées. Migration exécutée, échec et reprise de l’indexation essayés par le demandeur, ainsi qu’un PDF avec tableau. Lot validé par le demandeur.
- **Suite :** mise en ligne (séquence 12), puis mesure de qualité (E04-S10, séquence 13).

## 2026-12-29 — Lecture des PDF et chargements bloqués

- **Fait :** texte des PDF remis dans l’ordre de la page (affiches et colonnes), bouton « Voir le PDF d’origine », fin des chargements sans réponse. Aucune nouvelle story : toujours 29 sur 30.
- **Base de données :** aucune migration.
- **Vérifié :** 358 tests, lint, types et build réussis ; extrait de `Sécheresse_hivernale.pdf`, PDF d’origine et coupure du Wi-Fi essayés par le demandeur, tous conformes.
- **Décisions :** l’application affiche le texte d’un PDF, sans sa mise en page ; une demande à Supabase est abandonnée après 10 secondes, 60 pour un fichier.
- **À savoir :** un PDF déjà ajouté garde son ancien texte jusqu’à sa mise à jour.
- **Suite :** mise en ligne (séquence 12), puis mesure de qualité (E04-S10, séquence 13).

## 2026-12-29 — Conversations, résumé et démonstration

- **Fait :** poursuivre une conversation et la retrouver dans l’historique (E04-S6), résumer un document (E04-S7), charger les cinq documents fictifs avec un bouton (suite d’E02-S9), retrouver un document nommé dans une question. 29 stories sur 30.
- **Base de données :** `20261231090000_conversations.sql` exécutée par le demandeur.
- **Vérifié :** 340 tests, lint, types et build réussis ; démonstration, résumé, conversation suivie, historique, coupure du Wi-Fi et second compte essayés par le demandeur sur le vrai Supabase, tous conformes.
- **Décisions :** 20 résumés par compte et par jour ; résumé affiché sans être enregistré ; les échanges passés aident à comprendre une question, sans servir de preuve.
- **À reprendre :** extrait d’un PDF qui mélange deux phrases ; page restée une fois sur « Chargement… », cause non établie.
- **Suite :** mise en ligne (séquence 12), puis mesure de qualité (E04-S10, séquence 13).

## 2026-12-29 — L’assistant répond avec ses sources

- **Fait :** poser une question et obtenir une réponse avec ses sources (E04-S5), signaler une information absente (E04-S8), réessayer après une panne sans doublon (E04-S9). Le critère d’E02-S5 sur les citations d’un document retiré est clos. 27 stories sur 30.
- **Base de données :** `20261230120000_assistant.sql` exécutée par le demandeur.
- **Vérifié :** 304 tests, lint, types et build réussis ; réponse, refus, consigne cachée, coupure du Wi-Fi, document retiré et accès d’un second compte essayés par le demandeur sur le vrai Supabase.
- **Décisions :** 50 questions par compte et par jour ; une réponse dont une citation est introuvable dans les documents n’est pas affichée ; reprise manuelle après une erreur de Gemini.
- **À reprendre :** recherche par nom de document dans l’assistant ; extrait d’un PDF qui mélange deux phrases ; page de recherche restée une fois sur « Chargement… », cause non établie.
- **Suite :** question complémentaire et conversations dans l’historique (E04-S6), résumé (E04-S7), puis mesure de qualité (E04-S10).

## 2026-12-29 — Clôture des sprints 1 à 6

- **Fait :** 24 stories sur 30 marquées terminées, après confirmation de leurs critères d’acceptation par le demandeur ; clôture validée par le demandeur le 2026-12-29.
- **Reporté au sprint 7 :** le critère d’E02-S5 sur les citations d’un document retiré, qui dépend de l’assistant.
- **Suite :** sprint 7, l’assistant répond avec ses sources (E04-S5, E04-S6, E04-S7), à la séquence 9.

## 2026-12-29 — Relecture du code et corrections

- **Fait :** relecture de toutes les stories développées, complétée par des relecteurs indépendants ; 13 corrections (dont celle d’un test) et 4 ajouts de tests, sans nouvelle fonctionnalité. La plus importante : un lien de récupération non validé pouvait ouvrir le changement de mot de passe d’un compte déjà connecté (E01-S5).
- **Base de données :** `20261230090000_search_compound_words.sql` exécutée par le demandeur ; recherche par nom complet essayée, conforme.
- **Vérifié :** 240 tests, lint, types et build réussis ; principaux écrans contrôlés dans Edge avec un faux Supabase local. La coupure réseau pendant un ajout (E02-S1) n’a été ni simulée ni testée.
- **Laissé de côté :** historique limité à 50 recherches ; un fichier inutilisé, privé, peut rester stocké après une coupure.
- **Suite :** assistant IA (sprints 7 et 8), à la séquence 9.

## 2026-12-29 — Mise à jour des documents et jeu de démonstration

- **Fait :** remplacer le fichier d’un document en gardant son nom, son dossier et son historique (E02-S8) ; corpus fictif en fichiers TXT, Markdown et PDF dans `docs/jeu-demo` (E02-S9). L’epic E02 est terminée.
- **Base de données :** `20261229233000_resource_updates.sql` exécutée par le demandeur.
- **Vérifié :** 188 tests, lint, types et build réussis ; mise à jour, refus d’un PDF illisible et retour à la version d’origine essayés par le demandeur sur le vrai Supabase, tous conformes.
- **Décisions :** les versions précédentes ne sont pas conservées ; un document mis à jour repasse à « À indexer » ; 30 stories au lieu de 28.
- **Suite :** assistant IA (sprints 7 et 8), à la séquence 9 ; y fermer aussi le cas rare d’un remplacement pendant l’enregistrement des vecteurs.

## 2026-12-29 — Dossiers

- **Fait :** créer, renommer et supprimer des dossiers ; ranger un document ; filtrer la liste par dossier (E02-S6 et E02-S7).
- **Base de données :** `20261229230000_folders.sql` exécutée par le demandeur.
- **Vérifié :** 155 tests, lint, types et build réussis ; lot testé par le demandeur sur le vrai Supabase (confirmation globale).
- **Décisions :** dossiers à un seul niveau ; supprimer un dossier garde ses documents ; 28 stories au lieu de 26.
- **Suite :** assistant IA (sprints 7 et 8), à la séquence 9.

## 2026-12-29 — Finitions du parcours des ressources

- **Fait :** zone de dépôt, refus expliqué dès la sélection, retour à la connexion si la session expire pendant un ajout, reprise du détail, confirmation après renommage et retrait.
- **Base de données :** aucune migration.
- **Vérifié :** 131 tests, lint, types et build réussis ; ajout et refus vérifiés par le demandeur sur le vrai Supabase.
- **Décision :** les dossiers entrent dans le périmètre, ce qui remplace la décision « pas de dossiers dans le MVP ».
- **Suite :** lot « dossiers » dans l’E02.

## 2026-12-29 — Fin du parcours sans IA et plafonds journaliers

- **Fait :** accueil personnalisé avec recherches récentes, message de session expirée, pages d’erreur en français, menu mobile entièrement visible ; plafonds journaliers des appels à Gemini.
- **Base de données :** `20261229210000_daily_limits.sql` exécutée par le demandeur.
- **Vérifié :** 131 tests, lint, types et build réussis ; lot revérifié dans le navigateur par le demandeur.
- **Décisions :** pas de dossiers dans le MVP ; 100 recherches par le sens et 500 passages indexés par compte et par jour, comme valeurs de départ.
- **En attente :** « Écrire une note » dans l’application, proposée hors MVP et non décidée.
- **Suite :** assistant IA (sprints 7 et 8), à la séquence 9.
