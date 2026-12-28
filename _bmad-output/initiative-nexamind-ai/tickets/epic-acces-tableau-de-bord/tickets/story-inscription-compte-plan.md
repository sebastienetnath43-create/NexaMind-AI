---
title: "E01-S2 — Créer un compte"
type: feature
ticket: "2"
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
  - docs/maquettes/inscription.html
  - docs/architecture-technique.md
---

<frozen-after-approval reason="intention appartenant à la personne — ne pas modifier sans renégociation">

## Intention

**Traces :** E01-REQ-02, E01-REQ-03, INV-1, OKR-2

**Problème :** Un nouveau visiteur doit pouvoir créer un compte avec des informations valides, comprendre les erreurs et corriger sa saisie sans perdre les champs renseignés. L’ouverture d’une session dépend du réglage de confirmation d’adresse de Supabase Auth.

**Approche :** Réaliser uniquement E01-S2 à partir du formulaire et du client Supabase déjà présents. Valider les champs avant l’envoi, bloquer une confirmation de mot de passe différente et distinguer l’inscription avec session de celle qui attend une confirmation d’adresse.

</frozen-after-approval>

## Notes de mise en œuvre

Ce parcours existe déjà dans `src/app/auth-form.tsx` et utilise le client navigateur Supabase existant. L’investigation n’a trouvé aucun manque fonctionnel évident dans les critères du ticket ; ne modifier que les écarts réellement révélés par la vérification. Le composant partagé comporte aussi le formulaire de connexion : laisser cette branche intacte pour la session séparée d’E01-S4. Aucune migration ni dépendance nouvelle n’est attendue. La vérification navigateur utilisera uniquement une adresse choisie par la personne, jamais un mot de passe de compte de test.

## Notes d’implémentation

- L’inscription existante valide le nom, l’adresse, le mot de passe et sa confirmation avant l’appel à `signUp`. Une confirmation différente bloque l’appel, conserve les champs et affiche une alerte près du dernier champ.
- Le résultat distingue une session immédiate (retour sur `/`, où E01-S1 affiche l’état connecté) d’une inscription sans session (consigne de confirmer l’adresse). Les erreurs Auth sont reformulées sans effacer la saisie.
- Supabase peut masquer l’existence d’une adresse déjà inscrite en retournant un utilisateur sans identité. Le formulaire traite ce cas avant l’état « confirmation d’adresse » afin de ne pas annoncer à tort qu’un compte vient d’être créé. Voir la [documentation Supabase Auth JavaScript](https://supabase.com/docs/reference/javascript/v1#sign-up).
- Une réponse sans utilisateur ni erreur explicite affiche un message d’échec avec reprise au lieu d’annoncer une création confirmée.
- Le parcours d’inscription existant couvrait déjà les critères principaux ; une correction ciblée gère maintenant la réponse Supabase obfusquée. Les fichiers déjà modifiés pour E01-S1 et E01-S4 sont conservés, et la branche de connexion n’a pas été modifiée.
- La revue initiale a révélé le cas d’adresse déjà inscrite masqué par Supabase ; la branche de réponse a été corrigée avant finalisation.
- `npm.cmd exec -- eslint src` et `npm.cmd exec -- next build --webpack` réussissent. `npm.cmd test` ne peut pas s’exécuter car aucun script `test` n’est défini. Les parcours réels Supabase restent à vérifier dans le navigateur par la personne, sans compte de test.

## Journal de triage de la revue

- Moyen — `src/app/auth-form.tsx` : une réponse Supabase obfusquée pour une adresse déjà inscrite aurait été annoncée comme une création réussie ; le formulaire affiche maintenant une erreur d’adresse avant l’état de confirmation. La seconde revue rapide n’a relevé aucun autre constat.

## Vérification

**Commandes :**
- `npm.cmd exec -- eslint src` — résultat attendu : aucune erreur ESLint dans le code de l’application.
- `npm.cmd exec -- next build --webpack` — résultat attendu : compilation de production, vérification TypeScript et génération des routes réussies.
- `npm.cmd test` — vérifier si le dépôt fournit un script de test ; s’il n’en fournit pas, le consigner sans en installer.

**Vérifications manuelles :**
- Saisir un nom, une adresse valide et deux mots de passe concordants ; avec une adresse de son choix, confirmer le compte et le comportement de session correspondant au réglage de confirmation d’adresse.
- Saisir deux mots de passe différents ; vérifier que l’envoi est bloqué, que l’erreur est annoncée près du champ de confirmation et que les valeurs restent corrigeables.
- Essayer une adresse invalide et vérifier qu’elle est signalée avant l’appel à Supabase. Vérifier également qu’une erreur de service affiche une explication et permet une nouvelle tentative.
- Vérifier qu’aucune validation ou redirection du formulaire de connexion n’a changé et qu’aucune migration SQL n’a été créée ou exécutée.
