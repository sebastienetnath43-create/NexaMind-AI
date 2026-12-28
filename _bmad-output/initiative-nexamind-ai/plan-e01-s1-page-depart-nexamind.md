---
title: "E01-S1 — Page de départ NexaMind"
type: feature
ticket: "1"
created: "2026-12-28"
status: built
baseline_revision: "8ad26074368177d2986b712f67e40cd181b19a7c"
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - docs/DESIGN.md
  - docs/EXPERIENCE.md
  - docs/maquettes/accueil.html
  - docs/architecture-technique.md
---

<frozen-after-approval reason="intention appartenant à la personne — ne pas modifier sans renégociation">

## Intention

**Traces :** E01-REQ-01, INV-1, OKR-2

**Problème :** Une personne qui découvre NexaMind doit trouver clairement comment commencer. Après une connexion réussie, la route `/` affiche aujourd’hui la même page publique qu’avant : rien ne lui confirme que sa session est active.

**Approche :** Réaliser uniquement E01-S1. Garder la page publique et ses accès à l’inscription et à la connexion, puis afficher un badge visible « Compte connecté » sur `/` lorsque Supabase confirme une session valide. Sans session, garder l’état visiteur. N’afficher ni données privées ni tableau de bord.

**Périmètre de session :** Une seule story est traitée ici : E01-S1. E01-S2 puis E01-S4 seront réalisées dans des sessions distinctes. Conserver leurs fichiers déjà modifiés et ne changer ni l’inscription ni le comportement de connexion pendant E01-S1.

**Récupération du mot de passe :** Retirer le lien mort `/recuperation` du formulaire de connexion, sans créer de formulaire ni de route de récupération. Le lien restera absent jusqu’à E01-S5, qui pourra l’ajouter avec une destination fonctionnelle. Cette suppression est un nettoyage d’interface demandé ; elle ne démarre pas le développement d’E01-S4 ou E01-S5.

## Notes de mise en œuvre

- Réutiliser `src/lib/supabase/server.ts` et la vérification/actualisation de session existante dans `src/proxy.ts` et `src/lib/supabase/proxy.ts`. Afficher le badge uniquement à partir des informations d’identité vérifiées par Supabase.
- Sur `/`, une session valide produit un état visible et accessible « Compte connecté ». Une personne sans session garde la page publique et ses liens. Le contenu de la page reste utilisable dans les deux cas.
- Ne pas développer E01-S2, E01-S4, E01-S3 (tableau de bord protégé) ni E01-S5 (récupération). Ne créer aucune migration et ne modifier aucun réglage Supabase. Ne pas ajouter de déploiement, d’assistant IA, de vectorisation ou de RAG.
- Garder les modifications non commitées actuelles. La session ne touche pas aux validations, appels Auth, messages d’erreur ou redirections des formulaires d’inscription et de connexion, hormis la suppression du lien de récupération sans destination.

## Vérification

**Commandes :**
- `npm.cmd exec -- eslint src` — résultat attendu : aucune erreur ESLint dans le code de l’application.
- `npm.cmd exec -- next build --webpack` — résultat attendu : compilation de production, vérification TypeScript et génération des routes réussies. Le build et le lint par défaut ont déjà rencontré un refus d’accès à `_bmad/render`.

**Vérifications manuelles :**
- Sans session, ouvrir `/`, confirmer la présence du nom NexaMind et des accès inscription/connexion, suivre chaque accès jusqu’au bon formulaire et vérifier l’absence de débordement horizontal sur petit écran.
- Avec une session Supabase valide, ouvrir `/` et confirmer que « Compte connecté » est visible, sans données privées ni tableau de bord.
- Vérifier que le lien de récupération est absent et qu’aucune route de récupération n’a été créée.
- Vérifier que les fichiers et comportements d’E01-S2 et E01-S4 restent inchangés, sauf la suppression du lien mort.

</frozen-after-approval>

## Notes d’implémentation

- `src/app/page.tsx` lit les informations de session vérifiées côté serveur et affiche l’état de connexion dans un composant `Suspense`. Next.js 16 active Cache Components ; placer la lecture des cookies dans cette limite conserve le prérendu de la page publique et diffuse l’état de session à la requête.
- `src/app/globals.css` ajoute un indicateur compact et lisible pour l’état connecté.
- `src/app/auth-form.tsx` retire uniquement le lien vers la route de récupération inexistante ; les champs, validations, appels Supabase et redirections des formulaires restent inchangés.
- `_bmad-output/initiative-nexamind-ai/sprint-01-suivi.md` suit uniquement l’avancement d’E01-S1 pour cette session et laisse les vérifications navigateur ouvertes.
- Après le test navigateur, Next.js 16 a signalé l’usage de `Date.now()` pendant le prérendu de la vérification Supabase. `SessionIndicator` attend maintenant `connection()` à l’intérieur de sa limite `Suspense` pour effectuer cette lecture à la requête.

## Résultats de vérification

- `npm.cmd exec -- eslint src` : réussi.
- `npm.cmd exec -- next build --webpack` : réussi, avec TypeScript et génération des pages.
- `npm.cmd test` : aucun script de test n’est défini dans `package.json`.
- `git diff --check` : réussi.
- Revue BMAD rapide : aucun constat.
- Le rendu visuel mobile et la présence du badge avec un compte connecté n’ont pas été testés dans le navigateur ; aucun mot de passe de compte de test n’a été utilisé.
