---
title: "E01-S5, E01-S3 et E02-S1 à S3 — Accès protégé et ressources"
type: feature
ticket: "lot-e01-e02-access-resources"
created: "2026-12-28"
status: in-review
baseline_revision: "106419d21cb0f46e9bc06708d99852e56012dd67"
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
review_loop_iteration: 0
context:
  - docs/epics.md
  - docs/DESIGN.md
  - docs/EXPERIENCE.md
  - docs/architecture-technique.md
  - docs/maquettes/recuperation-mot-de-passe.html
  - docs/maquettes/ressources.html
  - docs/maquettes/detail-ressource.html
---

<frozen-after-approval reason="intention appartenant à la personne — ne pas modifier sans renégociation">

## Intent

**Traces:** E01-REQ-04, E01-REQ-05, E01-REQ-06, E01-REQ-08, E02-REQ-01, E02-REQ-02, E02-REQ-03, E02-REQ-04, E02-REQ-06, INV-1, INV-RES-1, OKR-2

**Problem:** Le sprint 1 n’a pas encore de récupération de compte ni d’accueil interne protégé ; aucune ressource ne peut être ajoutée, parcourue ou consultée.

**Approach:** Finir les deux stories restantes du sprint 1 puis livrer les trois stories du sprint 2 : récupération de compte, tableau de bord authentifié, stockage partagé des documents avec liste et détail. Les documents restent « En cours » tant que le pipeline de préparation de la séquence 9 ne les a pas traités.

**Décisions du demandeur :** ne pas ajouter d’extraction PDF ni de dépendance ; les PDF restent « En cours » jusqu’à la séquence 9. E01-S5 se limite à la demande du lien ; afficher une confirmation indiquant que l’e-mail est envoyé si le compte existe. Ne pas développer l’écran de nouveau mot de passe avant la configuration des e-mails Supabase.

## Boundaries & Constraints

**Always:** INV-1 — refuser fonctions et contenus internes sans session Supabase valide. INV-RES-1 — toute session valide peut lire et gérer les ressources communes ; l’auteur sert à l’audit et ne limite pas l’accès. Garder les clés publiques existantes et ne jamais utiliser une clé `service_role`.

**Never:** Ne pas exécuter de migration SQL. Ne pas dépendre de l’envoi d’e-mails pour les essais. Ne pas implémenter l’assistant, l’extraction/vectorisation/RAG de la séquence 9, ni le déploiement Vercel de la séquence 12. Ne pas modifier le parcours existant d’inscription ou de connexion hors liens/retours nécessaires aux stories.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E01-REQ-08 | Valid recovery request | Adresse valide, compte connu ou non | Même confirmation neutre dans les deux cas | Une erreur d’envoi affiche un message générique et permet de réessayer |
| E01-REQ-05 / INV-1 | Anonymous dashboard request | Session absente/expirée | Redirection vers connexion, aucun contenu privé | Retour après connexion limité à une route interne sûre |
| E02-REQ-01 / INV-RES-1 | Accepted upload | TXT, MD ou PDF jusqu’à 10 Mio et session valide | Fichier privé et métadonnée partagée en état « En cours » | Échec de transfert ou d’enregistrement expliqué, reprise possible |
| E02-REQ-02 | Rejected upload | Type refusé ou fichier de plus de 10 Mio | Aucun fichier ajouté | Formats et limite sont indiqués avant transfert |
| E02-REQ-03 | Resource list | Liste vide, remplie ou indisponible | Nom, type, date, état ; action d’ajout si vide | État d’erreur avec possibilité de recharger |
| E02-REQ-04 | Resource detail | Ressource en cours/échec/prête | État et disponibilité expliqués ; contenu si prêt | Ressource inconnue renvoie une page introuvable |

</frozen-after-approval>

## Code Map

- `src/lib/supabase/server.ts:createClient` and `src/lib/supabase/client.ts:createClient` — reuse cookie-aware server and browser clients; use only the publishable key.
- `src/lib/supabase/proxy.ts:updateSession` — refreshes auth cookies but is not an authorization guard; each internal server page must verify claims itself.
- `src/app/auth-form.tsx` — existing login/signup form; add the recovery link without changing those flows.
- `src/app/page.tsx`, `src/app/sign-out-button.tsx` — public landing/session pattern and local sign-out behavior to preserve.
- `src/app/globals.css` — shared visual tokens and responsive styles; add resource/dashboard styles here.
- `supabase/migrations/.gitkeep` — destination for the new resources table, private Storage bucket, and authenticated shared-access policies. There is no existing resource schema.
- `docs/architecture-technique.md` — resources are shared; author is audit metadata; the later pipeline owns text extraction/indexing.

## Tasks & Acceptance

**Execution:**
- [x] `src/app/recuperation/*`, `src/app/auth-form.tsx` — demande de récupération validée, accusé neutre et possibilité de réessayer.
- [x] `src/app/(workspace)/*`, navigation et styles partagés — tableau de bord et routes de ressources protégés côté serveur, états vides/erreur et déconnexion ; responsive codé, contrôle navigateur encore manuel.
- [x] `supabase/migrations/20261228120000_resources.sql`, interfaces et accès aux ressources — métadonnées, bucket privé, règles RLS partagées, ajout validé, liste et détail ; SQL non exécuté.
- [x] Lint ciblé et build de production Webpack vérifiés ; aucun script de test automatisé n’est défini. Les vérifications navigateur nécessitant une session et l’envoi e-mail restent manuelles.
- [x] `_bmad-output/initiative-nexamind-ai/sprint-01-suivi.md` mis à jour et suivi du sprint 2 créé avec les états et vérifications constatés.

**Acceptance Criteria:**
- E01-REQ-08 : QUAND une demande valide est soumise pour une adresse connue ou non, le système affiche la même confirmation (« un e-mail sera envoyé si le compte existe ») ; QUAND l’adresse est invalide ou l’envoi échoue, il explique le problème et permet de réessayer.
- E01-REQ-04/05 : QUAND une session valide ouvre l’espace, le système affiche les accès du tableau de bord et les états vides des ressources/conversations récentes ; QUAND aucune session valide n’ouvre une route interne, le système redirige vers la connexion sans rendre de contenu privé.
- E01-REQ-06 : QUAND le parcours d’accès se termine, l’interface reste utilisable sur mobile et vérifiable dans le navigateur sans erreur bloquante.
- E02-REQ-01/02 : QUAND une personne connectée ajoute un fichier accepté de 10 Mio au plus, le système l’enregistre et affiche « En cours » ; QUAND le type ou la taille n’est pas accepté, il le refuse avec une explication.
- E02-REQ-03 : QUAND la liste des ressources s’ouvre, le système affiche nom, type, date et état, ou un état vide avec une action d’ajout.
- E02-REQ-04 : QUAND un détail de ressource s’ouvre, le système affiche son contenu si elle est prête, sinon son état et pourquoi elle n’est pas disponible pour la recherche, avec un retour à la liste.
- INV-1/INV-RES-1 : QUAND une requête anonyme accède aux ressources, elle est refusée ; QUAND un compte valide accède aux ressources partagées, il est autorisé indépendamment de la personne qui les a ajoutées.

## Implementation Notes

- 2026-12-28 : routes `/recuperation`, `/espace`, `/ressources` et `/ressources/[id]` ajoutées. Chaque page interne vérifie les claims Supabase côté serveur dans le layout. Les paramètres de retour de connexion sont limités à des chemins locaux `/...`.
- Les ressources sont partagées entre tous les comptes authentifiés. La migration crée une table avec `created_by` pour l’audit, un bucket Storage privé et des politiques RLS sans filtre d’auteur en lecture/gestion. Aucune clé `service_role` n’est utilisée.
- Les imports acceptés sont TXT, MD et PDF jusqu’à 10 Mio. Le fichier privé est transféré avant les métadonnées ; si l’insertion échoue, le navigateur tente de retirer l’objet Storage. Les ressources commencent à l’état `processing` et seul le pipeline ultérieur pourra les rendre prêtes.
- Le détail rend le contenu stocké quand une ressource est `ready` et porte du texte ; sinon il explique l’état et l’indisponibilité pour la recherche. Aucun extracteur PDF ni pipeline n’a été ajouté.
- La récupération de compte envoie la demande Supabase et présente un message neutre. L’écran de nouveau mot de passe n’a pas été développé ; l’adresse de retour est `/recuperation` en attente de configuration e-mail.

## Plan Change Log

- 2026-12-28 : implémentation du lot et actualisation des suivis sprint 1 et sprint 2. Aucun changement de périmètre approuvé.

## Review Triage Log

## Design Notes

The requested email constraint means delivery itself cannot be used as a demo test. The browser flow can still verify validation and the neutral confirmation; actual delivery/recovery needs a configured Supabase mail provider. No credentials or test-account passwords are used.

Resource upload should keep the bucket private and use the authenticated browser client plus RLS. Persist a generated object path and metadata; clean up an uploaded object if metadata insertion fails. Never use uploader ownership as an access filter. The sequence 9 processing flow will move the status from « En cours » to « Prêt » or « Échec ».

## Verification

**Commands:**
- `npm.cmd run lint` — expected: no lint errors.
- `npm.cmd run build` — expected: successful production build.
- `npm.cmd test` — run if a test script exists; otherwise record that the repository defines no test script.

**Résultats du 2026-12-28 :** `npm.cmd exec -- eslint src` réussi ; `npm.cmd exec -- next build --webpack` réussi. `npm.cmd run lint` échoue car ESLint n’a pas accès à `_bmad/render/...`; `npm.cmd run build` échoue sur le même accès refusé dans Turbopack. Aucun script `test` n’existe. Aucun flux navigateur, connexion, récupération e-mail ou migration SQL n’a été exécuté. Contrôles visuels, session Supabase, stockage et politiques réelles restent à faire avec l’environnement de la personne.

**Manual checks:**
- Test auth redirects, dashboard, upload validation, empty/list/detail states in the browser with the user’s own session; do not automate password login or email delivery.
