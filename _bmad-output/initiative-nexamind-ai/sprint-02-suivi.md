# Suivi — Sprint 2

**État du sprint : Implémentation codée, intégration Supabase et vérifications navigateur à faire**  
**Périmètre :** E02-S1, E02-S2 et E02-S3.  
**Lot :** ajout, liste et détail des ressources partagées. La migration SQL est préparée mais n’a pas été exécutée, conformément aux consignes.

## Objectif du sprint

Permettre à une personne connectée d’ajouter un fichier TXT, Markdown ou PDF (10 Mio maximum), de parcourir les ressources communes et d’ouvrir leur détail. Les documents restent « En cours » tant que le pipeline de préparation n’est pas livré.

## Tableau de suivi

| Story | État | Preuve / lien | Blocage ou vérification restante |
|---|---|---|---|
| E02-S1 — Ajouter un document | Implémentée, intégration à faire | `src/app/(workspace)/ressources/upload-form.tsx`, `src/lib/resources.ts`, `supabase/migrations/20261228120000_resources.sql` | Appliquer la migration dans un environnement autorisé et vérifier un ajout avec une session utilisateur ; vérifier refus taille/type dans le navigateur. |
| E02-S2 — Parcourir les ressources | Implémentée, intégration à faire | `src/app/(workspace)/ressources/page.tsx` ; liste partagée, état vide et erreur/rechargement | Migration non exécutée ; états à vérifier avec liste vide/remplie et erreur de service. |
| E02-S3 — Lire le détail d’une ressource | Implémentée, intégration à faire | `src/app/(workspace)/ressources/[id]/page.tsx` ; contenu prêt, états en cours/échec et page introuvable | Les fichiers importés sont en cours ; aucun contenu prêt avant le pipeline de séquence 9. Vérifier les états en navigateur. |

## Vérifications réalisées

- `npm.cmd exec -- eslint src` : réussi.
- `npm.cmd exec -- next build --webpack` : réussi (compilation, TypeScript, routes et traces de build).
- `npm.cmd run lint` : bloqué par accès refusé à `_bmad/render/...` ; le lint ciblé passe.
- `npm.cmd run build` : Turbopack échoue sur le même accès refusé ; le build Webpack de repli passe.
- `npm.cmd test` : aucun script `test` n’est défini ; aucune configuration Jest, Vitest ou Playwright n’est présente.
- Aucun SQL n’a été exécuté et aucun compte utilisateur n’a été utilisé pour tester le parcours.

## Contrôles restant à faire

- Vérifier les parcours en navigateur avec une session fournie par la personne, sans automatiser une connexion par mot de passe.
- Vérifier l’accès partagé entre deux comptes si des sessions sont disponibles.
- Exécuter la migration uniquement dans une étape explicitement autorisée.
- La suppression de fichier après échec d’insertion de métadonnée est tentée côté client ; confirmer le comportement Storage dans l’environnement Supabase.

## Mise à jour — réparations de l’étape 1 (2026-12-28)

- Le build noté réussi plus haut datait d’avant la dernière modification des pages : il échouait sur `/espace`, `/ressources` et `/ressources/[id]` (session lue hors de `<Suspense>`). Il réussit de nouveau, avec Turbopack.
- La redirection après connexion n’accepte plus que des chemins internes (`src/lib/safe-path.ts`).
- La migration limite les droits par colonne : auteur, état et contenu ne sont pas modifiables par un compte connecté. Elle n’est toujours pas exécutée sur Supabase ; ses droits sont testés sur un PostgreSQL local.
- Commandes : `npm test`, `npm run lint`, `npm run typecheck` et `npm run build` réussissent.
- Restent à faire : exécuter la migration, puis vérifier les parcours dans le navigateur avec deux comptes.

## Mise à jour — finitions du parcours des ressources (2026-12-29)

**État : validée par le demandeur le 2026-12-29 ; les cases non cochées n’ont pas été confirmées sur le vrai Supabase.** Plan : [plan-finitions-ressources.md](plan-finitions-ressources.md).

Les cinq stories de l’E02 étaient déjà livrées ; ce lot comble les écarts restants avec les écrans validés.

| Story | Ajout | Fichiers |
|---|---|---|
| E02-S1 — Ajouter | Zone de dépôt ; fichier refusé expliqué dès sa sélection | `ressources/upload-form.tsx` |
| E02-S1 — Ajouter | Session expirée pendant l’ajout : retour à la connexion, puis aux ressources | `ressources/upload-form.tsx` |
| E02-S3 — Lire le détail | « Réessayer » quand le détail ne charge pas | `ressources/[id]/page.tsx` |
| E02-S4, S5 — Renommer, retirer | Message de confirmation, visible 8 secondes | `ressources/notice.tsx`, `ressources/layout.tsx`, `resource-actions.tsx` |

- Aucune migration, aucune nouvelle table, aucun réglage Supabase : le test d’isolation est inchangé.
- Indexation, recherche et assistant non modifiés.

### Vérifications réalisées

- Tests (131), lint, types et build réussis. Ces écrans n’ont pas de test automatique dans le dépôt.
- Parcours dans Edge avec un faux Supabase local : dépôt accepté et refusé, ajout, renommage, panne puis reprise du détail, retrait annulé puis confirmé, session expirée, largeur mobile de 375 px.

### À vérifier par le demandeur

- [x] Déposer un fichier accepté, puis un fichier refusé : ajout « Prêt » et deux messages de refus obtenus sur le vrai Supabase (2026-12-29).
- [ ] Renommer puis retirer un document : la confirmation s’affiche.
- [ ] Se déconnecter dans un autre onglet, puis ajouter un fichier : retour à la connexion.

## Mise à jour — dossiers (2026-12-29)

**État : terminée ; validée par le demandeur sur le vrai Supabase le 2026-12-29.** Plan : [plan-dossiers-ressources.md](plan-dossiers-ressources.md).

| Story | État | Fichiers |
|---|---|---|
| E02-S6 — Gérer des dossiers | Codée | `supabase/migrations/20261229230000_folders.sql`, `src/lib/folders.ts`, `ressources/folder-actions.ts`, `ressources/folder-controls.tsx` |
| E02-S7 — Ranger un document | Codée | Mêmes fichiers, `ressources/page.tsx`, `ressources/[id]/page.tsx`, `ressources/upload-form.tsx` |

### Vérifications réalisées

- Tests (155), lint, types et build réussis. Le test d’isolation couvre la table `folders` : `tests/folders-migration.test.ts`.
- Parcours dans Edge avec un faux Supabase local : 20 contrôles, largeur mobile comprise.

### Validation du demandeur (2026-12-29)

Confirmation globale : « J’ai testé et c’est bon. » Le détail de chaque essai n’a pas été précisé ; la liste proposée était :

- Exécuter `20261229230000_folders.sql` (nécessaire pour que la page des ressources fonctionne).
- Créer un dossier, y ranger un document, puis ouvrir le dossier.
- Supprimer le dossier : le document reste dans « Sans dossier ».
- Avec un second compte : aucun dossier visible. Non confirmé séparément ; ce cas est couvert par le test d’isolation.

## Mise à jour — mise à jour des documents et jeu de démonstration (2026-12-29)

**État : terminée ; lot validé par le demandeur le 2026-12-29. L’epic E02 est terminée (S1 à S9).** Plan : [plan-mise-a-jour-document.md](plan-mise-a-jour-document.md).

| Story | État | Fichiers |
|---|---|---|
| E02-S8 — Mettre à jour un document | Codée | `supabase/migrations/20261229233000_resource_updates.sql`, `ressources/replace-action.ts`, `ressources/replace-button.tsx`, `ressources/upload-file.ts`, `src/lib/resources.ts` |
| E02-S9 — Préparer le jeu de démonstration | Codée | `docs/jeu-demo/`, `tests/demo-corpus.test.ts` |

- Aucune nouvelle table : la migration ajoute la date de mise à jour aux ressources. L’isolation de cette colonne et du texte remplacé est testée dans `tests/resource-updates-migration.test.ts`.
- Aucune nouvelle fonction d’indexation, de recherche ou d’assistant. Un document mis à jour passe à « À indexer ».

### Vérifications réalisées

- Tests (188), lint, types et build réussis.
- Parcours dans Edge avec un faux Supabase local : format refusé, PDF illisible, remplacement, réparation d’un document en échec, session expirée ; liste sans débordement à 375 px.

### Validation du demandeur (2026-12-29)

- [x] `20261229233000_resource_updates.sql` exécutée sur le vrai Supabase.
- [x] Lot validé. Essais demandés faits dans l’application, tous conformes selon le demandeur : ajout de D2, mise à jour avec la version 2, refus de `pdf-illisible.pdf`, retour à la version d’origine.

## Mise à jour — relecture du code (2026-12-29)

| Story | Correction | Commit |
|---|---|---|
| E02-S1 — Ajouter un document | Une réponse perdue ne supprime plus le fichier d’un document peut-être enregistré | `1714681` |
| E02-S5 — Retirer une ressource | « Annuler » et Échap sont bloqués pendant l’opération | `f8a6999`, `9a033f1` |
| E02-S7 — Ranger un document | Un ajout dans un dossier supprimé entre-temps est expliqué | `4c0f52c` |
| E02-S3 — Lire le détail d’une ressource | Un document en échec est signalé comme absent de la recherche | `3aa0244` |
| E02-S2 — Parcourir les ressources | Dates à l’heure de Paris ; leur test détecte vraiment l’erreur | `b39a70c`, `fb40cbf` |
| E02-S6 — Gérer des dossiers | Un nom de dossier trop long est expliqué | `4d7c433` |
| E02-S1, E02-S5 | Tests ajoutés : stockage privé et retrait d’un document | `3c6821e`, `8ff68cc` |

### Vérifications réalisées

- Tests (240), lint, types et build réussis.
- Dossier supprimé, document en échec, nom trop long et fenêtre bloquée contrôlés dans Edge avec un faux Supabase local.
- La coupure réseau d’E02-S1 n’a été ni simulée ni testée.

### Validation du demandeur (2026-12-29)

Confirmation globale : « je valide ». Le détail de chaque essai n’a pas été précisé ; l’essai proposé était de créer un dossier avec un nom de plus de 80 caractères.
