# Plan des sprints — NexaMind AI MVP

Ce plan présente, en termes simples, ce qui sera réalisé et montré à la fin de chaque sprint.

| Sprint | Objectif | Stories | Ce que je pourrai montrer à la fin | Type |
|---|---|---|---|---|
| 1 | Afficher NexaMind, permettre l’inscription, la connexion et la récupération, puis ouvrir l’accueil protégé. | Première page NexaMind (E01-S1) ; Créer un compte (E01-S2) ; Se connecter (E01-S4) ; Récupérer l’accès au compte (E01-S5) ; Tableau de bord protégé (E01-S3) | Une personne peut créer un compte, se connecter, demander un lien de récupération et ouvrir l’accueil ; une personne déconnectée ne peut pas accéder aux pages internes. | Standard |
| 2 | Ajouter des documents acceptés, parcourir la liste et lire un document. | Ajouter un document (E02-S1) ; Parcourir les ressources (E02-S2) ; Lire le détail d’une ressource (E02-S3) | Des fichiers `.txt`, `.md` et PDF texte apparaissent dans la liste ; je peux ouvrir un document et lire son contenu. | Standard |
| 3 | Organiser les ressources et retrouver un document avec des mots-clés. | Renommer une ressource (E02-S4) ; Retirer une ressource (E02-S5) ; Rechercher par mots-clés (E03-S1) | Je peux renommer ou retirer un document avec confirmation, puis rechercher des mots présents dans les ressources. | Standard |
| 4 | Gérer les recherches sans résultat ou en erreur, puis retrouver les recherches passées. | Comprendre les résultats de recherche (E03-S2) ; Enregistrer une recherche (E05-S1) ; Reprendre une recherche (E05-S2) | Je peux voir quoi faire si une recherche ne trouve rien ou échoue, puis rouvrir une ancienne recherche après rechargement. | Standard |
| 5 | Préparer les documents, découper le texte et indexer les passages. | Préparer le texte d’un document (E04-S1) ; Découper en passages (E04-S2) ; Indexer les passages (E04-S11) | Après traitement, le document montre son état et le nombre de passages ; une relance ne crée pas de doublons. | IA |
| 6 | Retrouver les passages par mots ou par sens et écarter les recherches hors sujet. | Rechercher les passages par sens (E04-S3) ; Combiner les recherches par mots et par sens (E04-S12) ; Filtrer les passages peu pertinents (E04-S4) | Une question reformulée retrouve un passage utile, les résultats sont dédupliqués et une requête volontairement hors sujet ne renvoie aucun résultat. | IA |
| 7 | Répondre aux questions à partir des ressources, conserver les conversations et résumer un document. | Répondre avec les sources (E04-S5) ; Reprendre une conversation (E04-S6) ; Résumer un document (E04-S7) | Je peux poser une question et ouvrir les sources affichées, retrouver la conversation après rechargement et demander le résumé d’un document. | IA |
| 8 | Signaler les informations absentes, permettre de reprendre après une panne et vérifier la qualité des réponses. | Signaler une information absente (E04-S8) ; Reprendre après une panne IA (E04-S9) ; Vérifier la qualité sur le jeu d’essai (E04-S10) | L’assistant indique quand les ressources ne répondent pas, permet de réessayer après une erreur et montre le résultat des vérifications sur les jeux de questions du MVP. | IA |

## Récapitulatif

- **Avancement au 2026-12-29 :** sprints 1 à 6 terminés, et premier lot de l’assistant (E04-S5, E04-S8, E04-S9) validé par le demandeur : 27 stories sur 30. Le critère d’E02-S5 sur les citations d’un document retiré est clos.
- **Reste à faire :** E04-S6 (poursuivre une conversation), E04-S7 (résumé) et E04-S10 (mesure de qualité) ; détail dans `sprint-06-suivi.md`.
- **Nombre total de sprints :** 8.
- **Nombre total de stories :** 30, dont E02-S6 et E02-S7 (dossiers), puis E02-S8 et E02-S9 (mise à jour, jeu de démonstration), lots ajoutés le 2026-12-29 après le sprint 4.
- **Point restant avant E04-S10 :** exécuter le jeu synthétique validé dans `docs/jeu-essai-rag.md` sur une application construite. Les valeurs RAG par défaut ont été acceptées ; aucun résultat n’est mesuré à ce stade.
