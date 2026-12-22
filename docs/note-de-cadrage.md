# Note de cadrage — NexaMind AI (MVP)

**Projet :** NexaMind AI (Challenge NexaWorks)  
**Approche :** Vibe Coding piloté (méthode BMAD)  
**Objectif :** Concevoir un MVP web fullstack servant de copilote métier intelligent basé sur une base documentaire centralisée et un mécanisme RAG.

---

## 1. Utilisateurs cibles

### Explicite dans le challenge
* **Collaborateurs** de NexaWorks : perdent du temps à rechercher l’information et produisent des réponses non homogènes.
* **Nouveaux arrivants** : rencontrent des difficultés à monter rapidement en compétence.
* **Clients finaux accompagnés (contexte métier)** : indépendants, petites entreprises et équipes projet (cités comme les bénéficiaires de NexaWorks, même si l’outil répond d’abord à un besoin interne).

### Hypothèses à confirmer
* **Manager / Référent connaissance** : un rôle dédié qui ajoute, organise, met à jour ou supprime les documents de référence pour éviter les contenus obsolètes.
* **Périmètre MVP** : on cible en priorité un utilisateur authentifié unique (collaborateur / nouvel arrivant) capable de gérer son espace ou ses contenus, sans gestion hiérarchique complexe.

---

## 2. Besoins & problématiques

### Explicite dans le challenge
* Centraliser une grande quantité d’informations dispersées (documents internes, notes de réunion, FAQ, procédures, fiches projets, comptes rendus clients, historiques de tâches, ressources métier).
* Retrouver rapidement les bonnes ressources et capitaliser les connaissances inexploitées.
* Homogénéiser les réponses grâce à un assistant conversationnel intelligent et contextualisé.
* Accélérer l’intégration (onboarding) des nouveaux arrivants.
* Offrir une expérience moderne, fluide et sécurisée.

### Hypothèses à confirmer
* **Traçabilité et confiance** : l’utilisateur doit voir les **sources/extraits** utilisés par l’IA et recevoir un message explicite (« information non trouvée ») si le document n’existe pas, plutôt qu’une hallucination.
* **Priorité à la sobriété** : une interface claire et des réponses rapides priment sur des animations ou des tableaux de bord complexes.

---

## 3. Périmètre du MVP (Fonctions indispensables — In-Scope)

### Explicite dans le challenge
* **Authentification sécurisée** : création de compte, connexion, accès protégé.
* **Tableau de bord** : point d’entrée central vers les fonctionnalités.
* **Gestion des contenus** : ajouter, organiser et consulter des ressources (gestion structurée de son espace).
* **Recherche dans les ressources** : retrouver rapidement des contenus disponibles.
* **Assistant conversationnel connecté aux données** : dialogue avec l’IA alimentée par les contenus de la plateforme.
* **Pipeline RAG et base vectorielle** : ingestion, découpage (*chunking*), vectorisation/indexation, recherche sémantique, injection de contexte dans le prompt et génération contextualisée.
* **Historique** : retrouver les échanges ou recherches précédents.
* **Au moins une fonctionnalité IA à forte valeur ajoutée** (parmi : Q&A documentaire, résumé automatique, reformulation, suggestion de ressources, aide à la rédaction, extraction d’infos).

### Hypothèses à confirmer (arbitrages MVP)
* **Formats d’ingestion limités au MVP** : texte brut, Markdown et/ou PDF simples (pour garantir un *chunking* propre et rapide à tester).
* **Action IA complémentaire retenue** : le **résumé automatique** ou la **reformulation intelligente** d’une fiche, en plus du Q&A RAG (facile à démontrer au jury).
* **Modèle d’accès simple** : chaque utilisateur authentifié accède à ses propres contenus (ou à un espace commun de démo) protégés par authentification/RLS.

---

## 4. Fonctions à reporter en V2 (Out-of-Scope)

*(Ces éléments ne sont pas exigés par le challenge et représentent des hypothèses d’exclusion pour sécuriser le MVP.)*

* Synchronisation temps réel avec des outils tiers (Google Drive, Notion, Slack, emails, CRM).
* Gestion avancée des rôles et permissions multi-équipes (RBAC granulaire, SSO entreprise).
* Agents autonomes multi-outils exécutant des actions externes (envoi d’emails, création de tickets).
* Édition collaborative en temps réel façon Notion / Google Docs.
* OCR complexe sur documents scannés, audio/vidéo et tableaux analytiques avancés (monitoring coûts/latence).

---

## 5. Critères de réussite du MVP (Validation)
1. Un utilisateur peut créer un compte, se connecter et accéder à son tableau de bord sans erreur.
2. L’ajout d’un document déclenche réellement son découpage et son indexation vectorielle.
3. Une question posée à l’assistant renvoie une réponse contextualisée **s’appuyant sur le document importé** (avec citation de la source).
4. Une question hors périmètre est identifiée comme telle sans invention manifeste.
5. L’historique des échanges reste consultable après rechargement de la page.