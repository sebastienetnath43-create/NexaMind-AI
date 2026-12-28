---
id: 3
type: story
title: "Tableau de bord protégé"
parent: epic-acces-tableau-de-bord
covers: ["E01-REQ-04", "E01-REQ-05", "E01-REQ-06"]
okrs: ["OKR-2"]
invariants: ["INV-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/accueil.html", "docs/architecture-technique.md"]
after: [4]
refined: true
hitl: false
risk: low
---

# Tableau de bord protégé

## Description
En tant qu’utilisateur connecté, je veux ouvrir mon tableau de bord afin d’accéder aux fonctions principales.

## Requirements
- **E01-REQ-04:** WHEN une session valide ouvre l’accueil, le système shall afficher le tableau de bord.
- **E01-REQ-05:** IF une session est absente ou terminée, THEN le système shall refuser l’accès à une page interne et ouvrir la connexion.
- **E01-REQ-06 (OKR-2):** WHEN le parcours d’accès se termine, le système shall permettre de vérifier la réussite dans le navigateur.

## Verification
- Une session valide ouvre l’accueil NexaMind.
- Une personne déconnectée est dirigée vers la connexion quand elle ouvre une URL interne.
- Après déconnexion, recharger l’URL interne ne montre aucun contenu privé.
- L’accueil donne accès aux fonctions principales et montre les ressources/conversations récentes ou leur état vide.
- Sur une fenêtre mobile, le menu se replie et les contenus restent utilisables sans défilement horizontal.

Verify: ouvrir l’accueil connecté, se déconnecter et essayer de rouvrir l’URL interne.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#accueil—maquette-accueil-html`
- architecture — `docs/architecture-technique.md`, AD-1, AD-5
