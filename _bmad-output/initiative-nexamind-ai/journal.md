# Journal du projet NexaMind AI

Une entrée par lot validé, la plus récente en premier. Le détail est dans les fichiers `sprint-0X-suivi.md` ; les lots antérieurs au 29 décembre 2026 au soir sont dans ces suivis et dans l’historique Git.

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
