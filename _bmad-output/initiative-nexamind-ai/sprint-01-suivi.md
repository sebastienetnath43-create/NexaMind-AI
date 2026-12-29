# Suivi — Sprint 1

**État du sprint : terminé ; validé par le demandeur dans le navigateur le 2026-12-29 (voir « Mise à jour » en fin de document)**
**Périmètre :** E01-S1, E01-S2, E01-S4, E01-S5 et E01-S3.  
**Note :** ce document suit l’implémentation et les vérifications du sprint ; les mentions « à vérifier » plus bas datent de la réalisation ; la clôture en fin de document fait foi.

**Lot livré :** implémentation de E01-S5 et E01-S3 terminée. Les vérifications navigateur et les parcours Supabase réels restent à faire. La migration des ressources du sprint 2 n’a pas été exécutée.
Le workflow BMAD `bmad-build` est disponible. L’accès à PyPI a été autorisé pour son rendu temporaire ; aucune dépendance n’a été installée dans le dépôt.

Le workflow `bmad-sprint-planning` n’étant pas installé dans ce projet, ce suivi est préparé manuellement à partir des stories retenues et de leurs dépendances.

## Objectif du sprint

Une personne découvre NexaMind, crée un compte ou se connecte, peut demander à récupérer son accès et ouvre ensuite un accueil protégé.

## Ordre et tableau de suivi

| Ordre | Story | Dépendance | Responsable | État | Début | Fin | Preuve / lien | Blocage |
|---:|---|---|---|---|---|---|---|---|
| 1 | E01-S1 — Première page NexaMind | Aucune | Codex | Terminée | 2026-12-28 | 2026-12-29 | `src/app/page.tsx`, `src/app/globals.css` ; lint ciblé et build Webpack réussis ; état de session visible sur `/`, lien mort retiré | — |
| 2 | E01-S2 — Créer un compte | E01-S1 | Codex | Terminée | 2026-12-28 | 2026-12-29 | `src/app/inscription/page.tsx`, `src/app/auth-form.tsx` ; validation des champs, détection de réponse obfusquée, lint et build vérifiés | — |
| 3 | E01-S4 — Se connecter | E01-S2 | Codex | Terminée | 2026-12-28 | 2026-12-29 | `src/app/connexion/page.tsx`, `src/app/auth-form.tsx` ; erreurs de connexion et reprise codées | — |
| 4 | E01-S5 — Récupérer l’accès au compte | E01-S4 | Codex | Terminée | 2026-12-28 | 2026-12-29 | `src/app/recuperation/page.tsx`, lien depuis `src/app/auth-form.tsx` ; validation, message neutre et reprise codés ; lint ciblé et build Webpack réussis | — |
| 5 | E01-S3 — Tableau de bord protégé | E01-S4 | Codex | Terminée | 2026-12-28 | 2026-12-29 | `src/app/(workspace)/layout.tsx`, `src/app/(workspace)/espace/page.tsx` ; claims contrôlés côté serveur, états vides et navigation ; lint ciblé et build Webpack réussis | — |

E01-S5 et E01-S3 dépendent toutes deux du socle d’authentification de E01-S4 ; aucune ne dépend de l’autre. L’ordre 4–5 est une séquence de travail proposée.

## Vérification des stories

### E01-S1 — Première page NexaMind

- [x] Le nom NexaMind et les accès inscription et connexion sont visibles dans l’implémentation.
- [x] Chaque accès pointe vers le bon écran (`/inscription`, `/connexion`).
- [x] Une session Supabase valide affiche « Compte connecté — votre session est active » sur `/` ; aucun contenu privé n’est affiché.
- [x] La page reste lisible sur une fenêtre mobile, sans défilement horizontal (à vérifier dans le navigateur). *(confirmé par le demandeur le 2026-12-29)*
- [x] Le lien mort vers la récupération du mot de passe est retiré ; aucune route de récupération n’est créée.
- **Preuve observée :** lint ciblé et build Webpack réussis ; comportement conditionnel codé avec les informations d’identité vérifiées par Supabase. Validation visuelle et parcours réel à faire dans le navigateur.

### E01-S2 — Créer un compte

- [x] Nom, adresse e-mail, mot de passe et confirmation concordante sont validés avant l’appel à Supabase Auth.
- [x] Une confirmation différente bloque l’envoi et affiche une erreur près du formulaire.
- [x] Les erreurs de saisie, adresse existante et service indisponible ont un message compréhensible et une reprise possible.
- [x] Le code suit le réglage Supabase Auth : session immédiate vers l’accueil ou confirmation d’adresse annoncée.
- [x] Parcours réels avec Supabase à vérifier dans le navigateur ; aucun compte de test n’a été utilisé. *(confirmé par le demandeur le 2026-12-29)*
- **Preuve observée :** lint ciblé et build Webpack réussis ; flux Auth non soumis.

### E01-S4 — Se connecter

- [x] Le code ouvre une session avec Supabase Auth puis revient à l’accueil.
- [x] Des identifiants invalides affichent une explication et permettent de réessayer sans effacer l’adresse.
- [x] Le lien vers l’inscription reste accessible.
- [x] Parcours réel avec Supabase à vérifier dans le navigateur ; aucun compte de test n’a été utilisé. *(confirmé par le demandeur le 2026-12-29)*
- **Preuve observée :** lint ciblé et build Webpack réussis ; flux Auth non soumis.

### E01-S5 — Récupérer l’accès au compte

- [x] Le code affiche la même confirmation neutre après toute demande acceptée par Supabase.
- [x] Une adresse invalide est signalée avant l’envoi.
- [x] Un échec de service affiche une explication et permet de réessayer.
- [x] Vérifier les états dans le navigateur. *(confirmé par le demandeur le 2026-12-29 ; à la réalisation, aucun envoi d’e-mail n’avait été testé)*
- **Preuve observée :** lint ciblé et build Webpack réussis ; aucun compte ni e-mail soumis.

### E01-S3 — Tableau de bord protégé

- [x] Le code présente l’accueil et les raccourcis ressources ; recherche et assistant sont explicitement signalés comme à venir.
- [x] Le tableau de bord présente les états vides des ressources et conversations.
- [x] Le layout vérifie les claims Supabase côté serveur et redirige une session absente vers la connexion.
- [x] Vérifier redirection, session et déconnexion dans le navigateur avec le compte de la personne. *(confirmé par le demandeur le 2026-12-29)*
- [x] Vérifier l’affichage mobile dans le navigateur. *(confirmé par le demandeur le 2026-12-29)*
- **Preuve observée :** lint ciblé et build Webpack réussis ; les routes privées restent à vérifier en navigateur.

## Sortie du sprint

- [x] Les critères de chaque story sont vérifiés dans le navigateur et les preuves sont consignées. *(confirmé par le demandeur le 2026-12-29)*
- [x] Les cas d’erreur et de refus d’accès pertinents sont vérifiés. *(confirmé par le demandeur le 2026-12-29)*
- [x] Les stories non terminées ou non vérifiées gardent leur état ouvert et leurs blocages sont notés.
- [x] La revue du sprint décrit uniquement les comportements effectivement observés.

## Vérifications du lot E01-S1 / S2 / S4

- `npm.cmd exec -- eslint src` : réussi.
- `npm.cmd exec -- next build --webpack` : réussi (compilation, TypeScript et génération des routes).
- `npm.cmd run lint` : bloqué par un répertoire `_bmad/render/...` auquel ESLint n’a pas accès.
- `npm.cmd run build` (Turbopack par défaut) : bloqué par le même accès refusé ; le build Webpack de repli passe.
- `npm.cmd test` : impossible, aucun script `test` n’est défini.
- Aucune configuration Vitest/Jest/Playwright n’est présente dans le projet. Aucun compte de test n’a été utilisé ; les parcours Supabase restent à vérifier manuellement dans l’application.
- Pour E01-S5 / E01-S3 : `npm.cmd exec -- eslint src` et `npm.cmd exec -- next build --webpack` réussis. `npm.cmd run lint` et `npm.cmd run build` restent bloqués par l’accès refusé à `_bmad/render/...` (ESLint/Turbopack). Aucun e-mail de récupération ni identifiant utilisateur n’a été soumis.

## Première story prête

**E01-S1 — Première page NexaMind** est la première story prête à réaliser. Elle n’a pas de dépendance. Son périmètre et ses critères sont détaillés dans [le ticket E01-S1](tickets/epic-acces-tableau-de-bord/tickets/story-page-depart-nexamind.md). Elle n’est pas développée dans le cadre de cette préparation.

## Mise à jour — fin du sprint 1 et du parcours sans IA (2026-12-29)

Lot choisi : les critères encore non remplis des stories sans IA. Plan : [plan-finitions-parcours-standard.md](plan-finitions-parcours-standard.md).

| Story | Ajout | Fichiers |
|---|---|---|
| E01-S1 — Première page | Avec une session ouverte, bouton « Ouvrir mon espace » | `src/app/page.tsx` |
| E01-S3 — Tableau de bord protégé | Salutation avec le nom, ajout de document toujours visible, 3 dernières recherches à reprendre, menu entièrement visible sur mobile | `espace/page.tsx`, `profile-name.tsx`, `src/lib/profile.ts` |
| E01-S4 — Se connecter | Message quand la session est absente ou expirée, y compris pendant une action (renommer, rechercher) | `src/app/connexion/page.tsx`, `src/lib/supabase/proxy.ts` |
| E02-S3, E05-S2 — États d’erreur | Pages « introuvable » et « erreur » en français, avec reprise et identifiant de suivi | `(workspace)/error.tsx`, `(workspace)/not-found.tsx`, `src/app/not-found.tsx` |

- Aucune migration ni réglage Supabase. Le nom vient du compte (saisi à l’inscription).
- Reste dépendant de l’assistant (séquence 9) : conversations récentes, ouverture de l’assistant depuis un résultat.

### Vérifications réalisées

- Tests (119), lint, types et build réussis.
- Parcours dans Edge avec un faux Supabase local : redirection, message de session, salutation, reprise d’une recherche, pages introuvables, page d’erreur puis reprise, accueil vide, panne des recherches, session expirée pendant un renommage et une recherche, largeur mobile de 375 px.

### Validation du demandeur (2026-12-29)

Confirmation globale : « J’ai revérifié dans le navigateur : les écarts sont corrigés. » Le détail de chaque essai n’a pas été précisé ; la liste proposée était :

- Accueil : nom affiché, recherches récentes, ajout de document.
- Ouvrir `/ressources` sans session : message, connexion, puis retour sur les ressources.
- Se déconnecter dans un autre onglet, puis renommer un document : retour à la connexion.
- Ouvrir une adresse de ressource inexistante.

## Mise à jour — relecture du code (2026-12-29)

| Story | Correction | Commit |
|---|---|---|
| E01-S5 — Récupérer l’accès au compte | Un lien de récupération non validé est refusé, même si un autre compte est connecté | `b3e2709` |
| E01-S5 — Récupérer l’accès au compte | La demande de lien ne révèle plus si un compte existe | `ecf3173` |
| E01-S2 — Créer un compte | Le motif d’un refus d’inscription est expliqué | `cba69f4` |
| E01-S2, E01-S5 — Mot de passe | Un mot de passe de plus de 72 octets est expliqué | `a4d7fa2` |
| E01-S3 — Tableau de bord protégé | Test ajouté : refus des personnes sans session | `cd8e717` |

### Vérifications réalisées

- Tests (240), lint, types et build réussis.
- Les quatre corrections contrôlées dans Edge avec un faux Supabase local.

### Validation du demandeur (2026-12-29)

Confirmation globale : « je valide ». Le détail de chaque essai n’a pas été précisé ; l’essai proposé était de changer son mot de passe avec un lien ouvert dans le même navigateur.

## Clôture des stories (2026-12-29)

**Terminées :** E01-S1 à E01-S5.

Le demandeur confirme : « Tous les critères d’acceptation des stories du sprint sont vérifiés et fonctionnent. »
