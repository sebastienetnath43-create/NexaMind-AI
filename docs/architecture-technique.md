---
title: "Architecture technique — NexaMind AI (MVP)"
template: arch-spine
label: "Architecture Spine"
version: 1.0.0
agents: [bmad-agent-architect]
sources:
  - "../_bmad-output/nexamind-ai/prd-nexamind-ai.md"
  - "EXPERIENCE.md"
  - "DESIGN.md"
status: final
created: "2026-12-28"
updated: "2026-12-28"
mode: fast
---

# Architecture technique — NexaMind AI (MVP)

## Table des matières

- [Résumé](#résumé)
- [Contexte et contraintes](#contexte-et-contraintes)
- [Architecture proposée](#architecture-proposée)
- [Couverture du PRD et des écrans](#couverture-du-prd-et-des-écrans)
- [Données et relations](#données-et-relations)
- [Règles communes](#règles-communes)
- [Choix techniques](#choix-techniques)
- [Hébergement et coûts](#hébergement-et-coûts)
- [Conséquences et changements difficiles](#conséquences-et-changements-difficiles)

## Résumé

Le MVP est une application web Next.js hébergée sur Vercel. Supabase gère les comptes, PostgreSQL, les fichiers et la recherche vectorielle avec pgvector. Le serveur Next.js protège les clés et orchestre l’indexation et les appels à Gemini. Pour environ 50 utilisateurs la première année, le coût d’hébergement peut rester à 0 € au départ si les quotas gratuits suffisent. Gemini peut être payant selon le modèle, la région et les quotas du compte.

**Décisions retenues :** garder une application Next.js, une base Supabase partagée pour la démo, une recherche par mots et par sens, et des traitements déclenchés à la demande. L’application n’ajoute ni serveur séparé ni système de tâches payant au MVP.

## Contexte et contraintes

- Le PRD validé couvre les comptes, les ressources `.txt`, `.md` et PDF texte, la recherche, les réponses RAG, le résumé automatique et l’historique.
- Chaque compte dispose d’un espace privé, créé à l’inscription, et ne gère que ses propres ressources (décision du 29 décembre 2026, qui remplace l’espace commun).
- Les réponses doivent présenter leurs sources et signaler quand les documents ne contiennent pas l’information.
- Les outils imposés sont Next.js, Supabase, pgvector, Gemini et Vercel.
- La cible est proche de zéro euro au départ et d’environ 50 utilisateurs en première année.
- Le document fixe l’architecture, pas les détails d’implémentation ni les noms de colonnes définitifs.

## Architecture proposée

```mermaid
flowchart TD
  U[Utilisateur dans le navigateur] -->|pages et actions| N[Next.js sur Vercel]
  N -->|session, autorisation et données| S[Supabase Auth et PostgreSQL]
  U -->|fichier avec autorisation| F[Supabase Storage]
  N -->|texte, vecteurs, recherche mots et sens| P[PostgreSQL avec recherche plein texte et pgvector]
  N -->|texte pertinent à résumer ou expliquer| G[API Gemini]
  P -->|passages et sources| N
```

| Brique | Rôle en mots simples | Pourquoi ce choix |
|---|---|---|
| Interface Next.js | Affiche l’accueil, les ressources, la recherche, l’assistant et l’historique. | Next.js est déjà installé et permet de garder l’interface et les actions serveur dans le même projet. |
| Actions serveur Next.js | Vérifient les demandes, parlent à Supabase et appellent Gemini sans exposer les clés privées au navigateur. | Une seule application suffit à ce volume et évite un serveur supplémentaire à maintenir. |
| Supabase Auth | Crée les comptes, ouvre les sessions et fournit l’identité de l’utilisateur. | Supabase est imposé et son authentification évite de construire un système de mots de passe soi-même. |
| PostgreSQL Supabase | Conserve les ressources, passages, recherches et conversations; sa recherche plein texte repère les mots exacts. | La recherche par mots répond à une capacité du PRD et évite d’ajouter un moteur de recherche séparé. |
| pgvector | Compare les vecteurs des passages pour trouver ceux qui ont un sens proche de la question. | Il réutilise PostgreSQL et évite de payer ou d’opérer une base vectorielle distincte. |
| Supabase Storage | Conserve les fichiers importés, tandis que la base conserve leur nom et leur état. | Les fichiers ne gonflent pas directement les lignes de la base et l’envoi direct évite de faire transiter les gros fichiers par Vercel. |
| Gemini | Produit les vecteurs de recherche, les réponses documentaires et les résumés. | Gemini est imposé et un seul fournisseur réduit le nombre d’intégrations à maintenir. |
| Vercel | Construit et héberge l’application Next.js. | Vercel prend en charge le déploiement Next.js et son offre Hobby permet un démarrage sans frais sous ses conditions. |

**Traitement d’un document :** le serveur vérifie le compte et autorise un envoi limité vers Storage; le navigateur y envoie le fichier. Le serveur vérifie ensuite le format et la taille, extrait le texte, le découpe en passages, demande leurs vecteurs à Gemini et enregistre le texte et les vecteurs dans PostgreSQL. L’état passe à « prêt » après ces opérations. En cas d’échec, l’état devient « échec » et l’utilisateur peut relancer le traitement.

**Mise à jour d’un document :** le navigateur envoie le nouveau fichier à une nouvelle adresse de Storage. Le serveur en extrait le texte, puis remplace en une seule écriture le texte et l’adresse du fichier ; l’ancien fichier est supprimé ensuite. Si le nouveau fichier est illisible, il est supprimé et l’ancienne version reste en place. Les passages sont recréés sans vecteurs : le document repasse à « À indexer ». Les recherches passées gardent leurs extraits.

**Traitement d’une question :** le serveur vérifie la session, transforme la question en vecteur avec Gemini, cherche les passages autorisés dans pgvector, puis transmet à Gemini uniquement ces passages. Il enregistre question, réponse et références de sources dans PostgreSQL. Pour une question complémentaire, la recherche porte aussi sur les questions récentes et Gemini reçoit les trois derniers échanges ; ils aident à comprendre la question, sans servir de preuve. Si le score de recherche est inférieur à un seuil à régler lors des essais, il renvoie le message « information non trouvée » sans demander une réponse libre à Gemini.

**Recherche de ressources :** le serveur lance la recherche par mots et la recherche par sens dans PostgreSQL; il combine et classe les résultats avant de renvoyer les titres et extraits. Cela couvre les requêtes exactes comme les formulations différentes qui ont un sens proche.

**Résumé :** le serveur charge les passages de la ressource choisie, appelle Gemini avec cette seule ressource, puis affiche le résumé rattaché au document. Le résumé n’est pas un nouveau document indexé. Seuls les 100 000 premiers caractères d’un document très long sont résumés, et l’écran l’indique.

## Couverture du PRD et des écrans

| Capacité ou écran validé | Briques responsables | Correspondance concrète |
|---|---|---|
| CAP-1 — compte et accès | Supabase Auth, garde serveur Next.js, règles RLS | Inscription, connexion, session, pages internes protégées et récupération du mot de passe. |
| CAP-1 — tableau de bord / Accueil | Interface Next.js, PostgreSQL | Ressources récentes, conversations récentes et accès recherche ou ajout. |
| CAP-2 — ressources et indexation | Next.js, Supabase Storage, PostgreSQL, Gemini, pgvector | Ajouter `.txt`, `.md` ou PDF texte; voir l’état; consulter, renommer, retirer et indexer. |
| CAP-3 — Recherche et résultats | Next.js, recherche plein texte PostgreSQL, pgvector | Recherche exacte et par sens; titre, extrait, ouverture de ressource et passage vers l’assistant. |
| CAP-4 — Assistant | Next.js, PostgreSQL, pgvector, Gemini | Conversation, réponse sourcée, question suivante et message clair si aucune preuve n’existe. |
| CAP-4 — détail de ressource et résumé | Next.js, Storage, PostgreSQL, Gemini | Afficher le document et son état; générer puis afficher un résumé rattaché à la ressource. |
| CAP-5 — Historique | Next.js, PostgreSQL | Retrouver les conversations, messages, sources et recherches après une nouvelle visite. |
| Écrans Connexion et Inscription | Supabase Auth, interface Next.js | Création de compte, connexion, erreurs de saisie et retours vers l’accueil. |
| Écran Récupération du mot de passe | Supabase Auth, interface Next.js | Demander un lien de réinitialisation et confirmer l’envoi sans révéler si le compte existe. |
| Écran Accueil | Interface Next.js, PostgreSQL | Présenter les raccourcis, ressources et échanges récents, avec état vide utile. |
| Écran Assistant | Next.js, Gemini, pgvector, PostgreSQL | Afficher la conversation, ses sources et ses états de chargement, erreur ou absence de preuve. |
| Écran Recherche | Next.js, PostgreSQL, pgvector | Saisir une requête, afficher les résultats ou l’absence de résultat, puis relancer. |
| Écrans Ressources et Détail | Next.js, Storage, PostgreSQL, Gemini, pgvector | Ajouter, consulter, résumer, renommer, retirer et montrer l’état d’indexation. |
| Écran Historique | Next.js, PostgreSQL | Ouvrir les conversations et recherches précédentes, y compris après rechargement. |
| États communs de toutes les pages | Interface Next.js et réponses normalisées des actions serveur | Afficher les états vide, chargement, erreur et terminé avec une prochaine action compréhensible. |
| Menu, petits écrans et navigation | Interface Next.js | Menu partagé et mise en page responsive; aucun service distinct n’est nécessaire. |

Les parcours « retrouver une réponse », « rechercher », « ajouter une ressource », « résumer » et « reprendre l’historique » sont couverts par ces mêmes briques, sans service supplémentaire.

## Données et relations

| Donnée | Contenu | Liens |
|---|---|---|
| Compte | Identité et connexion; l’identifiant est fourni par Supabase Auth. | Un compte peut être auteur de plusieurs messages, recherches et ressources. Pour une ressource, l’auteur est une métadonnée d’audit ; il ne détermine pas les droits de lecture, modification ou retrait. |
| Profil | Nom d’affichage fourni à l’inscription et associé au compte. | Sert à personnaliser l’accueil; l’identité de connexion reste gérée par Supabase Auth. |
| Espace | Propriétaire et date de création. | Un compte possède un seul espace, créé à l’inscription ; un espace contient ses ressources. |
| Dossier | Nom, unique dans l’espace, et date de création. | Un dossier appartient à un espace et contient des ressources ; une ressource est dans un dossier au plus. Supprimer un dossier garde ses ressources. |
| Ressource | Nom, format, chemin Storage, état (`en cours`, `prête`, `échec`), dates d’ajout et de mise à jour, et compte ayant ajouté le fichier. | Une ressource contient plusieurs passages. |
| Passage | Texte extrait, position dans le document et vecteur pgvector. | Chaque passage appartient à une ressource et peut être cité par plusieurs réponses. |
| Conversation | Titre et dates de création/mise à jour. | Une conversation appartient à un compte et contient plusieurs messages. |
| Message | Rôle (`utilisateur` ou `assistant`), texte et date. | Un message appartient à une conversation; une réponse assistant peut avoir plusieurs sources. |
| Source de réponse | Référence au passage, au titre du document et à l’extrait affiché au moment de la réponse. | Relie un message assistant aux passages utilisés; le titre et l’extrait gardés en copie restent lisibles si la ressource est retirée. |
| Recherche | Texte de la requête, date et résultats retenus. | Appartient à un compte; conserve les références de résultats pour l’historique des recherches. |
| Résumé affiché | Texte retourné pour la ressource sélectionnée, conservé dans l’état de l’écran seulement. | Rattaché à la ressource affichée; n’entre pas dans l’historique ni dans l’index de recherche au MVP. |

```mermaid
erDiagram
  COMPTE ||--o{ CONVERSATION : possède
  CONVERSATION ||--o{ MESSAGE : contient
  COMPTE ||--o{ RECHERCHE : effectue
  COMPTE ||--|| ESPACE : possède
  ESPACE ||--o{ RESSOURCE : contient
  ESPACE ||--o{ DOSSIER : contient
  DOSSIER |o--o{ RESSOURCE : range
  COMPTE ||--o{ RESSOURCE : auteur_audit
  RESSOURCE ||--o{ PASSAGE : contient
  MESSAGE ||--o{ SOURCE_REPONSE : cite
  PASSAGE ||--o{ SOURCE_REPONSE : justifie
```

Les noms sont des concepts, pas une migration SQL prête à exécuter. Les types exacts, contraintes et index seront définis pendant la conception de la fonctionnalité d’import et de recherche. Le lien auteur–ressource sert à l’audit ; les droits suivent l’espace privé auquel la ressource appartient.

## Règles communes

### Comptes et droits

- Supabase Auth est la source de vérité pour l’identité et la session.
- Le réglage Supabase Auth de confirmation d’adresse est la source de vérité pour l’inscription : si la confirmation est active, aucune session interne n’est accordée avant le lien de confirmation ; sinon, l’inscription peut ouvrir l’accueil.
- Toutes les pages internes et actions serveur refusent les personnes sans session valide.
- Les tables privées activent RLS (Row Level Security : des règles SQL qui filtrent les lignes selon l’identité connectée).
- Les ressources sont lisibles et modifiables uniquement par le propriétaire de l’espace auquel elles appartiennent.
- Les règles RLS de PostgreSQL et de Supabase Storage limitent chaque ressource, fichier, passage et vecteur à l’espace du compte connecté. L’auteur reste une métadonnée d’audit.
- Quand une personne confirme le retrait, le serveur supprime le fichier de Storage ainsi que la ressource, ses passages et ses vecteurs. Les sources déjà enregistrées gardent leur titre et extrait en copie et signalent le retrait ; les résultats d’anciennes recherches indiquent que la ressource est indisponible.
- Les conversations, messages et recherches restent privés à leur compte propriétaire.
- Le navigateur ne reçoit jamais la clé de service Supabase ni la clé Gemini. Les opérations sensibles passent par le serveur; les règles RLS restent actives même si le serveur valide déjà la session.
- L’isolation est faite par compte. Un partage entre membres d’une équipe demanderait une notion de membres d’un espace, hors MVP.

| Données / opérations | Session absente | Toute session valide | Propriétaire de l’historique seulement |
|---|---|---|---|
| Ressources, dossiers, fichiers Storage, passages et vecteurs | Refus lecture/écriture | Ajout dans son propre espace | Lecture, renommage et retrait limités au propriétaire de l’espace |
| Recherches enregistrées | Refus lecture/écriture | Création autorisée pour le compte courant | Lecture, reprise et suppression limitées au compte courant |
| Conversations et messages | Refus lecture/écriture | Création autorisée pour le compte courant | Lecture et poursuite limitées au compte courant |
| Sources de réponses enregistrées | Refus | Pas d’accès direct non rattaché à une conversation | Visibles uniquement avec la conversation du propriétaire |

Les actions serveur qui utilisent une clé privilégiée doivent refaire les mêmes contrôles de session et de propriétaire, car cette clé peut contourner RLS. Vérifications de sécurité à faire pendant la réalisation : requête directe anonyme refusée pour chaque catégorie ; un compte ne peut ni lire ni modifier les ressources, fichiers, recherches, conversations et messages de l’autre.

### Erreurs et reprises

| Situation | Comportement commun |
|---|---|
| Fichier invalide ou trop volumineux | Refuser avant stockage, expliquer le format attendu et préserver le reste de l’écran. |
| Échec de stockage ou d’indexation | Marquer la ressource en échec, conserver une explication compréhensible et permettre une nouvelle tentative sans doublon. |
| Gemini indisponible ou quota atteint | Retourner une erreur temporaire, garder la question ou la ressource et proposer de réessayer; ne pas fabriquer de réponse. |
| Aucun passage pertinent | Répondre que l’information est absente des ressources; ne pas appeler Gemini pour inventer une réponse. |
| Session expirée ou accès interdit | Ne renvoyer aucune donnée; proposer une reconnexion et garder le retour vers l’écran demandé. |
| Erreur inattendue | Afficher un message simple avec identifiant de suivi; conserver le détail technique uniquement dans les journaux serveur sans secrets. |

Chaque action serveur vérifie les entrées, la session, les droits et les limites de taille ou de quantité avant d’appeler un service externe. Les opérations répétées doivent être idempotentes (répéter la même action ne crée pas de doublon), surtout pour l’import et l’indexation.

## Choix techniques

1. **AD-1 — Un seul serveur applicatif.** Binds : toutes les capacités MVP. Rule : les pages et actions vivent dans le projet Next.js; les Route Handlers servent les opérations qui doivent appeler un service externe ou être déclenchées depuis le navigateur. Why : cela limite les coûts fixes et le nombre de projets à comprendre.
2. **AD-2 — Base unique avec vecteurs.** Binds : ressources, recherche et assistant. Rule : les données métier et vecteurs restent dans PostgreSQL Supabase avec pgvector; aucun moteur de recherche séparé au MVP. Why : les mêmes règles d’accès peuvent couvrir les documents et leurs passages.
3. **AD-3 — Un espace privé par compte.** Binds : ressources, conversations et recherches. Rule : un compte ne lit et ne modifie que les ressources de son espace et son historique. Why : les documents d’une personne ne doivent pas être visibles par une autre, alors que l’inscription est ouverte.
4. **AD-4 — Récupération avant génération.** Binds : Q&A et résumé. Rule : le serveur fournit à Gemini seulement le contenu extrait et autorisé; sans passage jugé pertinent, il indique l’absence de source. Why : cette règle réduit les réponses inventées et rend chaque réponse vérifiable.
5. **AD-5 — Clés privées côté serveur.** Binds : tous appels Supabase privilégiés et Gemini. Rule : seules les clés publiques prévues pour le navigateur y sont présentes; clés de service et Gemini restent dans les variables d’environnement serveur de Vercel. Why : un visiteur ne peut pas récupérer ces clés depuis les fichiers envoyés à son navigateur.
6. **AD-6 — Limites d’usage explicites.** Binds : import, recherche, résumé et Q&A. Rule : appliquer les valeurs par défaut acceptées dans la section « Paramètres RAG » ; le jeu d’évaluation sert à calibrer le seuil de pertinence. Why : les services gratuits ont des limites et les appels IA peuvent coûter de l’argent.
7. **AD-7 — Recherche hybride dans PostgreSQL.** Binds : CAP-3, CAP-4 et les résultats affichés. Rule : combiner la recherche plein texte PostgreSQL avec la similarité pgvector. Why : les mots exacts et le sens des formulations différentes doivent tous deux retrouver une ressource.

### Paramètres RAG retenus et éléments à valider

Le demandeur a accepté ces valeurs par défaut le 28 décembre 2026 :

- embeddings texte avec `gemini-embedding-001` en 768 dimensions ; génération avec `gemini-3.5-flash-lite` ;
- taille maximale d’un fichier de 10 Mio ; les PDF scannés et l’OCR restent exclus ;
- passages d’environ 700 tokens avec 100 tokens de chevauchement ;
- plafonds par compte et par jour, comptés avant chaque appel à Gemini : 100 recherches par le sens, 500 passages indexés, 50 questions à l’assistant et 20 résumés (table `usage_limits`, 2026-12-29) ; au-delà, la recherche par mots continue ;
- citations de l’assistant retrouvées mot à mot dans le passage avant affichage ; sinon la réponse n’est pas montrée ;
- au plus 5 passages fournis pour une réponse ; reprise manuelle après erreur ;
- fusion des résultats lexicaux et vectoriels par ressource, sans doublon ; seuil de similarité fixé à 0,63 après mesure sur le jeu d’essai le 2026-12-29 (détail dans `sprint-05-suivi.md`).

La règle de jugement acceptée est : une réponse compte si sa source contient la preuve attendue sans la contredire ; un refus compte si l’assistant signale l’absence sans présenter de fait inventé. Les seuils restent ceux du PRD : acceptable 7/10 et 4/5, cible 9/10 et 5/5.

Le jeu d’évaluation synthétique de `docs/jeu-essai-rag.md` est validé par le demandeur le 28 décembre 2026. Il s’agit d’un corpus fictif de démonstration, pas de connaissances réelles de NexaWorks. Les identifiants de modèles ont été confrontés à la [liste Gemini](https://ai.google.dev/gemini-api/docs/models) et à la [documentation embeddings](https://ai.google.dev/gemini-api/docs/embeddings) consultées le 28 décembre 2026 ; les recontrôler au début du sprint IA.

## Hébergement et coûts

| Service | Démarrage estimé | Limite ou point d’attention |
|---|---:|---|
| Vercel Hobby | 0 €/mois pour usage personnel/non commercial conforme | Coût dès qu’un usage professionnel/commercial exige Pro (actuellement 20 $/mois) ou que l’équipe a besoin de capacités réservées au payant. Au dépassement des quotas gratuits, le service peut être limité ou suspendu, pas automatiquement facturé en plus. |
| Supabase Free | 0 €/mois | Inclut actuellement 500 Mo de base, 1 Go de fichiers et 50 000 utilisateurs actifs mensuels. Le passage au plan Pro (actuellement à partir de 25 $/mois) devient utile si l’on dépasse les quotas, exige des sauvegardes quotidiennes ou veut éviter la pause après une semaine d’inactivité. |
| Gemini API | Gratuit seulement si le modèle et le compte ont un quota gratuit disponible | Le coût commence dès le premier appel à un modèle sans quota gratuit ou après épuisement du quota. Les tarifs varient selon le modèle et le nombre de tokens; limiter les appels et choisir le modèle après comparaison. Sur l’offre gratuite, Google peut utiliser les contenus envoyés pour améliorer ses produits : ne pas transmettre de données confidentielles avec cette offre. |
| Nom de domaine personnalisé | Optionnel, payant | Garder l’adresse Vercel gratuite au début; acheter un domaine seulement si nécessaire pour la présentation. |

**Budget de départ visé : 0 €/mois hors domaine et éventuels appels Gemini facturés.** Ce zéro euro n’est possible que si l’usage de Vercel reste admissible au plan Hobby et si le modèle Gemini choisi reste dans un quota gratuit. Les services gratuits ne garantissent pas la disponibilité continue; Supabase Free ne fournit pas de sauvegardes quotidiennes et peut mettre le projet en pause. Pour un usage professionnel, prévoir Vercel Pro (actuellement 20 $/mois) et Supabase Pro (actuellement à partir de 25 $/mois), plus les appels Gemini payants selon le volume. Les tarifs sont en USD et peuvent exclure les taxes.

Références tarifaires consultées le 28 décembre 2026 : [Supabase — tarifs et quotas](https://supabase.com/pricing), [Supabase — facturation et pauses des projets](https://supabase.com/docs/guides/platform/billing-on-supabase), [Vercel Hobby](https://vercel.com/docs/plans/hobby), [Vercel — tarifs](https://vercel.com/pricing), [Google AI — tarifs et utilisation des données Gemini](https://ai.google.dev/gemini-api/docs/pricing). Les actions serveur suivent les [Route Handlers Next.js](https://nextjs.org/docs/app/getting-started/route-handlers), disponibles dans l’App Router déjà utilisé par le projet.

## Conséquences et changements difficiles

- **Pour la suite — serveur Next.js :** toutes les actions sensibles et les appels Gemini devront passer par le serveur. Les imports doivent rester sous les limites de taille et de durée de Vercel; si les PDF deviennent lourds, il faudra déplacer l’indexation vers un traitement en arrière-plan.
- **Pour la suite — PostgreSQL et pgvector :** documents, passages, mots-clés, vecteurs et historique restent dans Supabase. Toute recherche devra appliquer les mêmes règles d’accès avant de renvoyer les résultats.
- **Pour la suite — espaces privés :** recherche, fichiers, passages et vecteurs doivent toujours être filtrés par espace. Un partage d’équipe demanderait de nouvelles règles d’accès.
- **Coûts — quand ils commencent :** Vercel et Supabase coûtent quand les conditions d’usage professionnel ou les limites gratuites ne suffisent plus; Gemini peut coûter dès le premier appel selon le modèle, ou quand le quota gratuit est épuisé. Un domaine personnalisé coûte dès son achat.
- **Difficile à changer — isolation des données :** passer d’un espace par compte à des espaces d’équipe demande de revoir les règles RLS, les relations, les chemins de fichiers et les recherches.
- **Difficile à changer — modèle d’embeddings :** changer de modèle ou de taille de vecteur demande de recalculer les vecteurs de tous les passages et de reconstruire les index; le faire avant d’avoir beaucoup de documents coûte moins cher.
- **Difficile à changer — fournisseur de stockage ou de base :** les règles RLS, l’API Supabase et le stockage lient une partie de l’application à Supabase. Garder les appels derrière des fonctions serveur rend un remplacement futur plus localisé, mais demande tout de même une migration.
- **Décisions retenues :** un espace privé par compte; inscription ouverte; recherches textuelles et sémantiques combinées; résumé affiché sans sauvegarde durable; import direct vers Storage et indexation déclenchée par le serveur; appels Gemini plafonnés. Ces choix évitent de bloquer la démo et restent révisables avant un usage professionnel.
