---
id: 2
type: story
title: "Créer un compte"
parent: epic-acces-tableau-de-bord
covers: ["E01-REQ-02", "E01-REQ-03"]
okrs: ["OKR-2"]
invariants: ["INV-1"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/inscription.html", "docs/architecture-technique.md"]
after: [1]
refined: true
hitl: false
risk: low
---

# Créer un compte

## Description
En tant que nouveau visiteur, je veux créer un compte afin de pouvoir utiliser NexaMind.

## Requirements
- **E01-REQ-02:** WHEN un visiteur envoie des informations valides, le système shall créer son compte et respecter le réglage de confirmation d’adresse de Supabase Auth avant d’ouvrir une session.
- **E01-REQ-03:** IF l’inscription échoue, THEN le système shall expliquer l’erreur et garder les données corrigeables.

## Verification
- Le formulaire accepte un nom, une adresse e-mail et un mot de passe valides.
- La confirmation du mot de passe doit correspondre ; sinon, l’envoi est bloqué et l’erreur est affichée près du champ.
- Une inscription réussie confirme la création du compte.
- Une erreur d’entrée ou de service affiche une explication et permet une nouvelle tentative.
- Si la confirmation d’adresse e-mail est activée dans Supabase Auth, l’interface indique qu’il faut confirmer l’adresse avant l’ouverture d’une session ; si elle est désactivée, l’inscription réussie ouvre l’accueil.

Verify: créer un compte dans le navigateur, puis essayer une saisie invalide.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md`, `docs/maquettes/inscription.html`
- architecture — `docs/architecture-technique.md`, AD-1, AD-5
