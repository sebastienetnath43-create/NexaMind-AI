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
