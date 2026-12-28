# NexaMind AI — Epics, stories et sprints MVP

**Brouillon pour validation.** Ce découpage suit le PRD, les parcours UX et les choix d’architecture du projet. Il ne décrit pas de travail de développement effectué.

## Comment lire ce document

- Une **epic** est un grand objectif du produit.
- Une **story** décrit une seule chose utile qu’une personne peut faire. Elle est prévue pour une session de travail avec l’IA.
- Un **critère d’acceptation** est une vérification concrète : au moins un cas fonctionne et au moins un cas montre une erreur, une limite ou un refus.
- Les stories sont rangées selon leurs dépendances : une story ne commence qu’après ce dont elle a besoin.
- **Indexer** un document signifie préparer ses passages pour que la recherche puisse les retrouver.

## Décisions validées

1. **Récupération du mot de passe :** incluse dans le MVP, conformément au parcours UX.
2. **Recherche sans IA :** la recherche par mots-clés est livrée dans les sprints standard ; la recherche par sens et la combinaison des deux arrivent dans les sprints IA.
3. **Version montrable :** chaque sprint livre une version testable dans le navigateur local ; aucun déploiement public n’est requis.

## Hypothèses et points à régler

- Les limites exactes de taille des fichiers et des passages, ainsi que le score minimum de pertinence, seront fixés pendant la réalisation avec le jeu d’essai.

## Epics et stories

### E01 — Accès et tableau de bord

Une personne découvre NexaMind, crée son compte, se connecte et accède à une page protégée.

| Story | User story | Critères d’acceptation |
|---|---|---|
| E01-S1 — Socle Next.js, Supabase et première page · Sprint 1 | En tant que visiteur, je veux ouvrir la première page NexaMind reliée au socle Supabase afin de commencer sur une application fonctionnelle. | L’application Next.js s’ouvre sur une page visible avec les accès inscription et connexion ; la configuration Supabase permet aux stories suivantes d’utiliser Auth sans exposer de clé privée dans le navigateur ; si la configuration manque, la page affiche un message compréhensible au lieu d’échouer silencieusement. |
| E01-S2 — Créer un compte · Sprint 1 | En tant que nouveau visiteur, je veux créer un compte afin de pouvoir utiliser NexaMind. | Une adresse et un mot de passe valides créent le compte ; une adresse ou une saisie invalide affiche une explication et permet de corriger le formulaire. |
| E01-S4 — Se connecter · Sprint 1 | En tant qu’utilisateur inscrit, je veux me connecter afin d’ouvrir mon espace NexaMind. | Des identifiants valides ouvrent une session ; un mot de passe incorrect affiche une explication et permet de réessayer. |
| E01-S3 — Tableau de bord protégé · Sprint 1 | En tant qu’utilisateur connecté, je veux ouvrir mon tableau de bord afin d’accéder aux fonctions principales et reprendre mon activité récente. | Une session valide ouvre l’accueil avec les accès recherche et ajout, les ressources et conversations récentes ; une personne déconnectée qui ouvre une page interne est renvoyée vers la connexion ; sur petit écran, le menu se replie et le contenu reste utilisable. |
| E01-S5 — Récupérer l’accès au compte · Sprint 1 | En tant qu’utilisateur ayant oublié son mot de passe, je veux demander un lien de récupération afin de reprendre l’accès à mon compte. | Le formulaire confirme qu’une demande a été envoyée sans révéler si le compte existe ; une adresse invalide ou un échec d’envoi affiche un message et permet de réessayer. |

### E02 — Ressources documentaires

Une personne connectée ajoute, consulte et organise des fichiers `.txt`, `.md` et PDF texte. Les PDF scannés et l’OCR ne font pas partie du MVP.

| Story | User story | Critères d’acceptation |
|---|---|---|
| E02-S1 — Ajouter un document · Sprint 2 | En tant qu’utilisateur connecté, je veux ajouter un fichier texte, Markdown ou PDF texte afin de le rendre disponible dans l’espace commun. | Un fichier accepté apparaît avec son état de préparation ; un format refusé ou un fichier illisible affiche une explication. |
| E02-S2 — Parcourir les ressources · Sprint 2 | En tant qu’utilisateur connecté, je veux voir les ressources dans une liste afin de choisir un document. | Chaque ressource affiche son nom, son type, sa date et son état ; si la liste est vide, l’écran propose d’ajouter un document ; si la liste ne charge pas, un message propose de réessayer. |
| E02-S3 — Lire le détail d’une ressource · Sprint 2 | En tant qu’utilisateur connecté, je veux lire le contenu d’un document afin de vérifier ce que j’ai ajouté. | Un document prêt affiche son contenu ; un document encore en préparation ou en échec affiche son état et explique qu’il n’est pas disponible pour la recherche. |
| E02-S4 — Renommer une ressource · Sprint 3 | En tant qu’utilisateur connecté, je veux renommer un document afin de reconnaître son contenu dans la liste. | Un nouveau nom valide apparaît dans la liste et le détail ; un nom refusé est expliqué et peut être corrigé. |
| E02-S5 — Retirer une ressource · Sprint 3 | En tant qu’utilisateur connecté, je veux retirer un document avec confirmation afin d’enlever une ressource devenue inutile. | Confirmer retire le document de la liste ; annuler garde le document. |

### E03 — Recherche standard

Une personne retrouve une ressource par les mots qu’elle contient, sans dépendre de l’IA.

| Story | User story | Critères d’acceptation |
|---|---|---|
| E03-S1 — Rechercher par mots-clés · Sprint 3 | En tant qu’utilisateur connecté, je veux chercher des mots dans les ressources afin de retrouver un document sans IA. | Une requête contenant des mots d’un document prêt montre ce document avec un extrait ; une requête vide n’est pas envoyée. |
| E03-S2 — Comprendre et ouvrir les résultats · Sprint 4 | En tant qu’utilisateur connecté, je veux consulter un résultat ou continuer vers l’assistant afin d’utiliser l’information trouvée. | Chaque résultat montre le titre et un extrait et permet d’ouvrir le document ou l’assistant avec la question déjà saisie ; si rien ne correspond ou si la recherche échoue, l’écran propose une action utile et permet de réessayer sans perdre la requête. |

### E05 — Historique des recherches

Une personne retrouve ses recherches après rechargement. Les recherches restent privées à leur compte.

| Story | User story | Critères d’acceptation |
|---|---|---|
| E05-S1 — Enregistrer une recherche · Sprint 4 | En tant qu’utilisateur connecté, je veux retrouver une recherche que j’ai faite afin de ne pas perdre mon travail. | Une recherche terminée apparaît dans l’historique après rechargement ; un autre compte ne peut pas la consulter. |
| E05-S2 — Reprendre une recherche · Sprint 4 | En tant qu’utilisateur connecté, je veux ouvrir une ancienne recherche afin de revoir ses résultats. | Ouvrir une entrée affiche sa requête et ses résultats ; un historique vide explique comment lancer une première recherche ; si l’historique ne charge pas, un message propose de réessayer. |

### E04 — RAG et assistant IA

Dernier epic : l’application prépare les ressources, recherche les passages utiles, puis répond avec des sources. « RAG » signifie que l’assistant cherche d’abord dans les documents avant de formuler une réponse.

| Story | User story | Critères d’acceptation |
|---|---|---|
| E04-S1 — Préparer le texte d’un document · Sprint 5 | En tant qu’utilisateur connecté, je veux voir quand un document est préparé afin de savoir s’il pourra être utilisé. | Un fichier texte ou PDF texte lisible passe à l’état « Prêt » ; un fichier impossible à lire affiche un échec et une action de reprise. |
| E04-S2 — Découper un document en passages · Sprint 5 | En tant qu’utilisateur connecté, je veux que le document soit découpé en passages afin que la recherche puisse retrouver ses parties utiles. | Un document de plusieurs paragraphes produit des passages ordonnés et leur nombre est affiché ; un fichier vide ou sans texte exploitable ne passe pas à l’état prêt. |
| E04-S11 — Indexer les passages · Sprint 5 | En tant qu’utilisateur connecté, je veux que les passages soient préparés pour la recherche par sens afin qu’ils puissent être retrouvés. | Après indexation, le document indique qu’il est prêt pour la recherche ; si l’indexation échoue, le document affiche un échec et peut être retraité sans créer de doublons. |
| E04-S3 — Rechercher les passages par sens · Sprint 6 | En tant qu’utilisateur connecté, je veux chercher avec une question formulée librement afin de retrouver les passages qui parlent du sujet. | Une question reformulée retrouve un passage utile et son document ; un document pas encore prêt n’apparaît pas dans les résultats. |
| E04-S12 — Combiner les résultats de recherche · Sprint 6 | En tant qu’utilisateur connecté, je veux que les recherches par mots et par sens soient combinées afin de retrouver les ressources pertinentes. | Une recherche trouve un document correspondant aux mots exacts ou au sens de la demande ; une recherche sans correspondance affiche un résultat vide compréhensible. |
| E04-S4 — Écarter les passages hors sujet · Sprint 6 | En tant qu’utilisateur connecté, je veux que les passages hors sujet soient écartés afin d’éviter des résultats trompeurs. | Une question couverte par un document renvoie un passage utile ; une requête volontairement hors sujet ne renvoie aucun résultat. |
| E04-S5 — Répondre avec les sources · Sprint 7 | En tant qu’utilisateur connecté, je veux poser une question sur les ressources afin d’obtenir une réponse liée à leur contenu. | Une question couverte reçoit une réponse avec le nom du document et un extrait source ; le lien d’une source ouvre le document correspondant ; sans passage utilisable, aucune réponse n’est présentée comme un fait. |
| E04-S6 — Reprendre et poursuivre une conversation · Sprint 7 | En tant qu’utilisateur connecté, je veux retrouver une conversation et poser une question complémentaire afin de poursuivre mon échange. | Les questions, réponses et sources restent consultables après rechargement et une question complémentaire reçoit une réponse dans le même fil ; un autre compte ne peut pas ouvrir cette conversation. |
| E04-S7 — Résumer un document · Sprint 7 | En tant qu’utilisateur connecté, je veux demander le résumé d’une ressource afin d’en retenir les idées principales. | Le résumé porte sur le document choisi et s’affiche séparément ; si le résumé échoue, la ressource reste consultable et la demande peut être relancée. |
| E04-S8 — Signaler une information absente · Sprint 8 | En tant qu’utilisateur connecté, je veux savoir quand les ressources ne répondent pas à ma question afin de ne pas prendre une supposition pour un fait. | Une question sans passage pertinent reçoit un message d’information absente ; l’écran suggère de reformuler ou d’ajouter une ressource au lieu d’inventer une réponse. |
| E04-S9 — Reprendre après une panne IA · Sprint 8 | En tant qu’utilisateur connecté, je veux comprendre un échec temporaire et réessayer afin de ne pas perdre ma question. | Une panne ou une limite de service affiche une explication et garde la question ; réessayer ne crée pas un échange en double. |
| E04-S10 — Vérifier la qualité des réponses · Sprint 8 | En tant que responsable du MVP, je veux vérifier les réponses sur un jeu de questions afin de mesurer leur qualité. | Le jeu de 10 questions avec réponse permet de compter les réponses appuyées par une source et le résultat est comparé au seuil minimal de 7/10 ; le jeu de 5 questions sans réponse vérifie au moins 4 refus corrects, et un résultat inférieur est signalé comme non atteint. |

## Ordre et résultat des sprints

| Sprint | Objectif | Stories | Ce qui sera montrable à la fin | Type |
|---|---|---|---|---|
| 1 | Poser le socle Next.js/Supabase, ouvrir NexaMind et atteindre un tableau de bord protégé. | E01-S1, S2, S4, S3, S5 — 5 stories | Première page visible, accès Supabase préparé pour Auth, inscription, connexion, récupération, et accueil avec accès aux fonctions et éléments récents. | Standard |
| 2 | Ajouter, parcourir et lire les ressources acceptées. | E02-S1 à S3 — 3 stories | Ajout d’un fichier `.txt`, `.md` ou PDF texte, liste des ressources et lecture du document. | Standard |
| 3 | Organiser les ressources et commencer la recherche par mots-clés. | E02-S4, S5 ; E03-S1 — 3 stories | Renommage, retrait confirmé ou annulé, et recherche par mots-clés. | Standard |
| 4 | Terminer les états de recherche et conserver les recherches passées. | E03-S2 ; E05-S1, S2 — 3 stories | Messages compréhensibles quand il n’y a pas de résultat ou en cas d’erreur ; historique consultable après rechargement. | Standard |
| 5 | Extraire le texte, le découper et préparer les passages pour la recherche par sens. | E04-S1, S2, S11 — 3 stories | Un document traité affiche son état et le nombre de passages préparés ; les erreurs de préparation sont visibles. | IA |
| 6 | Retrouver les passages par mots ou par sens et écarter les recherches hors sujet. | E04-S3, S12, S4 — 3 stories | Des questions couvertes retrouvent un passage ; une requête volontairement hors sujet n’affiche aucun résultat. | IA |
| 7 | Répondre avec des sources, poursuivre les conversations et résumer les ressources. | E04-S5 à S7 — 3 stories | Réponses avec sources ouvrables, conversations consultables et poursuivables, et résumé lié au document choisi. | IA |
| 8 | Gérer l’absence de preuve et les pannes, puis vérifier la qualité. | E04-S8 à S10 — 3 stories | Refus explicites sans source, possibilité de réessayer après une panne et résultats du jeu de questions comparés aux seuils du PRD. | IA |

## Couverture du PRD

**Total du découpage : 8 sprints et 26 stories.** Chaque sprint contient de 3 à 5 stories. Les quatre premiers sprints livrent les fonctions standard sans IA ; les quatre suivants portent sur la préparation des ressources, la recherche IA, les réponses sourcées, puis la qualité et les garde-fous.

**Ordre en mots simples :** on met d’abord en place l’application et l’accès au compte ; ensuite on ajoute et consulte les documents ; puis on livre la recherche classique et son historique. Quand ces fonctions marchent sans IA, les sprints suivants préparent les documents pour l’IA, retrouvent les passages utiles, affichent les réponses avec leurs sources, puis vérifient les refus et les erreurs.

**Résultat attendu de la première story :** le navigateur ouvre une première page NexaMind dans l’application Next.js ; la configuration Supabase nécessaire à Auth est prête pour les stories suivantes et aucune clé privée n’est exposée au navigateur. Si la configuration Supabase manque, un message explique le problème.

| Capacité du PRD | Stories responsables | Couverture |
|---|---|---|
| CAP-1 — Compte, connexion et tableau de bord | E01-S1 à S5 | Socle Next.js/Supabase, inscription, connexion, récupération, accès protégé, raccourcis, éléments récents et affichage utilisable sur petit écran. Architecture : AD-1, AD-5. |
| CAP-2 — Gestion des ressources et indexation | E02-S1 à S5 ; E04-S1, S2, S11 | Ajout des formats MVP, liste, lecture, renommage, retrait, états d’erreur, découpage, vecteurs et état d’indexation. Architecture : AD-1 à AD-3, AD-5, AD-6. |
| CAP-3 — Recherche | E03-S1, S2 ; E04-S3, S4, S12 | Recherche plein texte sans IA, recherche sémantique, combinaison, pertinence, résultats ouvrables et passage vers l’assistant. Architecture : AD-2, AD-3, AD-7. |
| CAP-4 — Assistant et résumé | E04-S5 à S10 | Q&A contextualisé avec sources cliquables, questions complémentaires, résumé, refus sans preuve, reprise après panne et mesure de qualité. Architecture : AD-1, AD-2, AD-4 à AD-6. |
| CAP-5 — Historique | E05-S1, S2 ; E04-S6 | Historique des recherches et conversations, reprise après rechargement, question complémentaire et confidentialité par compte. Architecture : AD-2, AD-3. |

La revue confirme que chaque fonction du challenge est rattachée à au moins une story : comptes et accès protégé (E01-S2 à S4), tableau de bord (E01-S3), gestion des documents (E02-S1 à S5), pipeline RAG et base vectorielle (E04-S1, S2, S11), recherche (E03-S1, S2 et E04-S3, S4, S12), assistant conversationnel et résumé (E04-S5 à S10), historique (E05-S1, S2 et E04-S6). Les états d’attente, erreurs et reprises sont couverts par les critères des stories concernées.

## Limites du MVP

- Les PDF scannés et l’OCR ne sont pas pris en charge.
- Les connexions à Drive, Notion, Slack, courriel ou CRM, les rôles avancés, le SSO et les agents qui agissent sur d’autres services restent hors MVP.
- Les ressources sont partagées entre personnes connectées ; l’historique reste privé par compte. L’usage multi-équipes attend une vérification de l’isolation des données.
