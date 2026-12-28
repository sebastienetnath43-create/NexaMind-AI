---
id: 5
type: story
title: "Récupérer l’accès au compte"
parent: epic-acces-tableau-de-bord
covers: ["E01-REQ-08"]
okrs: ["OKR-2"]
invariants: ["INV-1"]
context: ["docs/EXPERIENCE.md", "docs/maquettes/recuperation-mot-de-passe.html", "docs/architecture-technique.md"]
after: [4]
refined: true
hitl: false
risk: medium
---

# Récupérer l’accès au compte

## Description
En tant qu’utilisateur ayant oublié son mot de passe, je veux demander un lien de récupération afin de reprendre l’accès à mon compte.

## Requirements
- **E01-REQ-08:** WHEN une personne demande un lien de récupération, le système shall confirmer la demande sans révéler si l’adresse est inscrite.
- **E01-REQ-08:** IF l’adresse est invalide ou le service échoue, THEN le système shall afficher une explication et permettre une nouvelle tentative.

## Verification
- Une adresse inscrite et une adresse inconnue reçoivent le même message de confirmation.
- Une adresse invalide est signalée avant l’envoi.
- Un échec de service affiche une action de reprise.

Verify: demander la récupération pour une adresse existante puis inconnue, et vérifier le comportement en cas d’échec.

## References
- design — `docs/EXPERIENCE.md`, `docs/maquettes/recuperation-mot-de-passe.html`
- architecture — `docs/architecture-technique.md`, AD-1, AD-5
