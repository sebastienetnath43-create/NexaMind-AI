# Découpage MVP en epics et stories

Chaque story est prévue pour une conversation de réalisation et une vérification dans le navigateur. Les critères listés sont les contrôles visibles à faire ; les détails des sources sont dans les tickets BMAD associés.

Le projet Next.js, les clients navigateur/serveur Supabase et le rafraîchissement de session existent déjà. Le sprint 1 s’appuie sur ce socle, remplace la page de démarrage Next.js, puis livre l’inscription, la connexion, la récupération du compte et l’accueil protégé.

## Sprints

### Sprint 1 — Une première version sécurisée est visible

Objectif : ouvrir NexaMind, se connecter ou créer un compte, puis atteindre une page d’accueil protégée.

| Story | User story | Critères d’acceptation |
| --- | --- | --- |
| E01-S1 — Première page NexaMind | En tant que visiteur, je veux voir une page NexaMind avec les accès connexion et inscription afin de comprendre comment commencer. | La page affiche le nom du produit et les deux accès ; la mise en page reste lisible sur mobile ; les liens ouvrent les bons écrans. |
| E01-S2 — Créer un compte | En tant que nouveau visiteur, je veux créer un compte afin de pouvoir utiliser NexaMind. | Nom, e-mail, mot de passe et confirmation valides créent le compte ; une confirmation différente bloque l’envoi ; les erreurs d’adresse ou de service sont expliquées ; si Supabase exige une confirmation d’adresse, l’interface annonce cette étape avant la session. |
| E01-S4 — Se connecter | En tant qu’utilisateur inscrit, je veux me connecter afin d’ouvrir mon espace NexaMind. | Un compte valide ouvre une session ; un identifiant incorrect affiche une explication ; le lien vers l’inscription reste accessible. |
| E01-S5 — Récupérer l’accès au compte | En tant qu’utilisateur ayant oublié son mot de passe, je veux demander un lien de récupération afin de reprendre l’accès à mon compte. | Une adresse existante et une adresse inconnue reçoivent la même confirmation ; une adresse invalide ou un échec d’envoi affiche un message et permet de réessayer. |
| E01-S3 — Tableau de bord protégé | En tant qu’utilisateur connecté, je veux ouvrir mon tableau de bord afin d’accéder aux fonctions principales. | Une session valide ouvre l’accueil ; une personne déconnectée est redirigée vers la connexion ; se déconnecter ferme l’accès aux pages internes. |

### Sprint 2 — Les ressources peuvent être ajoutées et consultées

Objectif : ajouter un document accepté, voir son état et lire son contenu depuis la liste des ressources.

| Story | User story | Critères d’acceptation |
| --- | --- | --- |
| E02-S1 — Ajouter un document | En tant qu’utilisateur connecté, je veux ajouter un fichier texte, Markdown ou PDF texte afin de le rendre disponible dans mon espace. | Les trois formats acceptés peuvent être sélectionnés ; un format non pris en charge est refusé avec explication ; après envoi, la ressource apparaît avec un état compréhensible. |
| E02-S2 — Parcourir les ressources | En tant qu’utilisateur connecté, je veux voir mes ressources dans une liste afin de choisir un document. | Chaque ligne montre nom, type, date et état ; une liste vide propose l’ajout ; ouvrir une ligne affiche le bon document. |
| E02-S3 — Lire le détail d’une ressource | En tant qu’utilisateur connecté, je veux lire le contenu d’un document afin de vérifier ce que j’ai ajouté. | Le détail montre le nom et le contenu ; un document en cours ou en échec affiche son état ; le retour à la liste fonctionne. |

### Sprint 3 — Les ressources sont organisées et recherchables

Objectif : modifier ou retirer une ressource et retrouver un document avec une recherche par mots-clés.

| Story | User story | Critères d’acceptation |
| --- | --- | --- |
| E02-S4 — Renommer une ressource | En tant qu’utilisateur connecté, je veux renommer un document afin de reconnaître son contenu dans la liste. | Le nouveau nom est validé ; le nouveau nom apparaît dans la liste et le détail ; le contenu du document reste accessible. |
| E02-S5 — Retirer une ressource | En tant qu’utilisateur connecté, je veux retirer un document avec confirmation afin d’enlever une ressource devenue inutile. | Le retrait demande confirmation ; annuler garde le document ; confirmer supprime le fichier et ses passages/vecteurs ; les citations historiques gardent leur extrait avec une indication de retrait et les anciens résultats sont signalés indisponibles. |
| E03-S1 — Rechercher par mots-clés | En tant qu’utilisateur connecté, je veux chercher des mots dans les ressources afin de retrouver un document sans IA. | Une requête non vide montre les documents correspondants ; un résultat peut être ouvert ; une requête vide n’est pas envoyée. |

### Sprint 4 — La recherche est terminée et l’historique reste consultable

Objectif : gérer les états sans résultat ou erreur, puis retrouver ses recherches après rechargement.

| Story | User story | Critères d’acceptation |
| --- | --- | --- |
| E03-S2 — Comprendre les résultats de recherche | En tant qu’utilisateur connecté, je veux voir un extrait ou un état sans résultat afin de décider quoi faire ensuite. | Chaque résultat montre titre et extrait ; aucun résultat propose de reformuler ou d’ajouter une ressource ; une erreur conserve la requête et permet de réessayer. |
| E05-S1 — Enregistrer une recherche | En tant qu’utilisateur connecté, je veux retrouver une recherche que j’ai faite afin de ne pas perdre mon travail. | Une recherche terminée est enregistrée avec sa date ; elle reste présente après rechargement ; un autre compte ne peut pas la consulter. |
| E05-S2 — Reprendre une recherche | En tant qu’utilisateur connecté, je veux ouvrir une ancienne recherche afin de revoir ses résultats. | L’historique est trié du plus récent au plus ancien ; ouvrir une entrée restaure la requête et ses résultats ; un état vide explique comment commencer. |

À la fin du sprint 4, les parcours standard (connexion, ressources, recherche par mots et historique de recherche) fonctionnent sans IA et sont montrables.

### Sprint 5 — Préparer les ressources pour la recherche sémantique (IA)

Objectif : extraire, découper et vectoriser les documents pour que leurs passages soient prêts à être recherchés par sens.

| Story | User story | Critères d’acceptation |
| --- | --- | --- |
| E04-S1 — Préparer le texte d’un document | En tant qu’utilisateur connecté, je veux voir quand un document est préparé afin de savoir s’il pourra être utilisé. | Les fichiers pris en charge donnent du texte exploitable ; l’état passe de « En cours » à « Prêt » ; un échec indique une action de reprise. |
| E04-S2 — Découper en passages | En tant qu’utilisateur connecté, je veux que le document soit découpé en passages afin que la recherche puisse retrouver ses parties utiles. | Un document de plusieurs paragraphes produit des passages ordonnés et leur nombre est affiché ; un fichier vide ou sans texte exploitable ne passe pas à l’état prêt. |
| E04-S11 — Indexer les passages | En tant qu’utilisateur connecté, je veux que les passages soient indexés afin qu’ils puissent être retrouvés par leur sens. | Après indexation, le document indique qu’il est prêt pour la recherche ; un échec est visible et peut être retraité sans créer de doublons. |

### Sprint 6 — Les passages pertinents sont retrouvés (IA)

Objectif : retrouver des passages par le sens de la question et filtrer les résultats trop éloignés.

| Story | User story | Critères d’acceptation |
| --- | --- | --- |
| E04-S3 — Rechercher par sens | En tant qu’utilisateur connecté, je veux chercher avec une question formulée librement afin de retrouver les passages qui parlent du sujet. | Une formulation différente des mots du document retrouve un passage pertinent ; chaque résultat indique sa ressource ; un document non prêt n’est pas utilisé. |
| E04-S12 — Combiner les recherches par mots et par sens | En tant qu’utilisateur connecté, je veux que les recherches par mots et par sens soient combinées afin de retrouver les ressources pertinentes. | Une requête retrouve les documents correspondant aux mots exacts ou au sens ; une ressource présente dans les deux ensembles n’apparaît qu’une fois ; sans correspondance, un état vide est affiché. |
| E04-S4 — Garder les résultats assez pertinents | En tant qu’utilisateur connecté, je veux que les passages éloignés soient écartés afin d’éviter des résultats trompeurs. | Les résultats sont classés par pertinence ; une requête volontairement hors sujet ne renvoie aucun résultat ; l’écran explique qu’aucun passage pertinent n’a été trouvé. |

### Sprint 7 — L’assistant répond avec ses sources (IA)

Objectif : afficher une réponse fondée sur des passages, garder les conversations et proposer un résumé de document.

| Story | User story | Critères d’acceptation |
| --- | --- | --- |
| E04-S5 — Poser une question documentaire | En tant qu’utilisateur connecté, je veux poser une question sur les ressources afin d’obtenir une réponse liée à leur contenu. | La réponse utilise les passages retrouvés ; chaque réponse affiche le nom et un extrait de ses sources ; ouvrir une source mène au document concerné. |
| E04-S6 — Reprendre une conversation | En tant qu’utilisateur connecté, je veux retrouver une conversation après rechargement afin de reprendre mon échange. | Cinq conversations gardent questions, réponses et sources ensemble après rechargement ; seul leur propriétaire peut les ouvrir. |
| E04-S7 — Résumer un document | En tant qu’utilisateur connecté, je veux demander le résumé d’une ressource afin d’en retenir les idées principales. | Pour D2, le résumé reprend le plafond de 30 euros, le reçu obligatoire et la date limite du 10, sans contredire le document ni ajouter d’information externe ; le résultat est distinct du contenu source ; une erreur permet de réessayer sans perdre la ressource. |

### Sprint 8 — L’IA sait dire quand elle ne sait pas (IA)

Objectif : éviter les réponses inventées, rendre les erreurs récupérables et vérifier la qualité sur le jeu d’essai du MVP.

| Story | User story | Critères d’acceptation |
| --- | --- | --- |
| E04-S8 — Signaler une information absente | En tant qu’utilisateur connecté, je veux savoir quand les ressources ne répondent pas à ma question afin de ne pas prendre une supposition pour un fait. | Sans passage pertinent, l’assistant dit que l’information manque ; il n’envoie pas une question sans preuve à la génération libre ; il propose de reformuler ou d’ajouter une ressource. |
| E04-S9 — Reprendre après une panne IA | En tant qu’utilisateur connecté, je veux comprendre un échec temporaire et réessayer afin de ne pas perdre ma question. | Une panne ou limite de quota affiche un message simple ; la question reste visible ; réessayer ne crée pas de conversation en double. |
| E04-S10 — Vérifier la qualité des réponses | En tant que responsable du MVP, je veux vérifier les réponses sur un jeu de questions afin de savoir si l’assistant respecte les seuils attendus. | Le jeu de 10 questions avec réponse compte les réponses appuyées ; le jeu de 5 questions sans réponse compte les refus corrects ; le rapport distingue les seuils acceptables (7/10 et 4/5) des cibles (9/10 et 5/5). |

## Hypothèses à confirmer

## Décisions retenues et validations restantes

- Le découpage de référence comporte 30 stories, dont E02-S6 et E02-S7 (dossiers), E02-S8 et E02-S9 (mise à jour, jeu de démonstration) ajoutées le 2026-12-29 ; les tickets et le plan de sprint doivent correspondre à cette liste.
- Chaque compte a un espace privé : ressources, recherches et conversations sont privées (décision du 2026-12-29).
- Le premier écran est une page d’accueil publique simple avec les accès connexion et inscription.
- La recherche standard est une recherche par mots-clés ; la recherche sémantique et hybride arrive avec l’IA.
- « Organiser » signifie renommer, retirer ou ranger dans un dossier (décision du 2026-12-29) ; sous-dossiers et catégories sont hors MVP.
- L’historique standard conserve les recherches ; l’épic IA ajoute les conversations à l’historique.
- Une version « montrable » en fin de sprint signifie testable dans le navigateur local, sans déploiement public obligatoire.
- Avant le sprint IA, valider le modèle/version Gemini, dimension des vecteurs, limite de taille des fichiers et du contexte, taille et chevauchement des passages, nombre de résultats et seuil de pertinence.
- Le jeu synthétique de 10 questions avec preuve et 5 questions sans réponse est validé ; son exécution reste à faire sur une application construite.
