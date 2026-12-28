# Suivi — Sprint 1

**État du sprint : À démarrer**  
**Périmètre :** E01-S1, E01-S2, E01-S4, E01-S5 et E01-S3.  
**Note :** ce document organise le travail futur. Aucune story n’est développée ou vérifiée ici.

Le workflow `bmad-sprint-planning` n’étant pas installé dans ce projet, ce suivi est préparé manuellement à partir des stories retenues et de leurs dépendances.

## Objectif du sprint

Une personne découvre NexaMind, crée un compte ou se connecte, peut demander à récupérer son accès et ouvre ensuite un accueil protégé.

## Ordre et tableau de suivi

| Ordre | Story | Dépendance | Responsable | État | Début | Fin | Preuve / lien | Blocage |
|---:|---|---|---|---|---|---|---|---|
| 1 | E01-S1 — Première page NexaMind | Aucune | À attribuer | À faire | — | — | — | — |
| 2 | E01-S2 — Créer un compte | E01-S1 | À attribuer | À faire | — | — | — | — |
| 3 | E01-S4 — Se connecter | E01-S2 | À attribuer | À faire | — | — | — | — |
| 4 | E01-S5 — Récupérer l’accès au compte | E01-S4 | À attribuer | À faire | — | — | — | — |
| 5 | E01-S3 — Tableau de bord protégé | E01-S4 | À attribuer | À faire | — | — | — | — |

E01-S5 et E01-S3 dépendent toutes deux du socle d’authentification de E01-S4 ; aucune ne dépend de l’autre. L’ordre 4–5 est une séquence de travail proposée.

## Vérification des stories

### E01-S1 — Première page NexaMind

- [ ] Le nom NexaMind et les accès inscription et connexion sont visibles.
- [ ] Chaque accès ouvre le bon écran.
- [ ] La page reste lisible sur une fenêtre mobile, sans défilement horizontal.
- **Preuve observée :** à consigner pendant le sprint.

### E01-S2 — Créer un compte

- [ ] Nom, adresse e-mail, mot de passe et confirmation concordante permettent de créer le compte.
- [ ] Une confirmation de mot de passe différente bloque l’envoi et affiche l’erreur près du champ.
- [ ] Les erreurs de saisie, adresse déjà utilisée ou service indisponible sont compréhensibles et permettent une reprise.
- [ ] Le comportement suit le réglage Supabase Auth : si la confirmation d’adresse est active, l’interface indique qu’il faut confirmer avant l’ouverture de session ; sinon, l’inscription réussie ouvre l’accueil.
- **Preuve observée :** à consigner pendant le sprint.

### E01-S4 — Se connecter

- [ ] Des identifiants valides ouvrent une session et l’accueil.
- [ ] Des identifiants invalides affichent une explication et permettent de réessayer.
- [ ] Le lien vers l’inscription reste accessible.
- **Preuve observée :** à consigner pendant le sprint.

### E01-S5 — Récupérer l’accès au compte

- [ ] Une adresse inscrite et une adresse inconnue reçoivent le même message de confirmation.
- [ ] Une adresse invalide est signalée avant l’envoi.
- [ ] Un échec de service affiche une action de reprise.
- **Preuve observée :** à consigner pendant le sprint.

### E01-S3 — Tableau de bord protégé

- [ ] Une session valide ouvre l’accueil NexaMind et ses accès aux fonctions principales.
- [ ] Les ressources et conversations récentes sont visibles, ou leur état vide est affiché.
- [ ] Une personne sans session est redirigée vers la connexion sans voir de contenu privé.
- [ ] Après déconnexion, recharger l’URL interne ne montre aucun contenu privé.
- [ ] Sur mobile, le menu se replie et le contenu reste utilisable sans défilement horizontal.
- **Preuve observée :** à consigner pendant le sprint.

## Sortie du sprint

- [ ] Les critères de chaque story sont vérifiés dans le navigateur et les preuves sont consignées.
- [ ] Les cas d’erreur et de refus d’accès pertinents sont vérifiés.
- [ ] Les stories non terminées ou non vérifiées gardent leur état ouvert et leurs blocages sont notés.
- [ ] La revue du sprint décrit uniquement les comportements effectivement observés.

## Première story prête

**E01-S1 — Première page NexaMind** est la première story prête à réaliser. Elle n’a pas de dépendance. Son périmètre et ses critères sont détaillés dans [le ticket E01-S1](tickets/epic-acces-tableau-de-bord/tickets/story-page-depart-nexamind.md). Elle n’est pas développée dans le cadre de cette préparation.

