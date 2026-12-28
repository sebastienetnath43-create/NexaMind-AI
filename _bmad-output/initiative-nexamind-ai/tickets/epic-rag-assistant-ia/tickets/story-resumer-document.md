---
id: 7
type: story
title: "Résumer un document"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-08"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-3"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/detail-ressource.html", "docs/architecture-technique.md"]
after: [2]
refined: true
hitl: false
risk: medium
---

# Résumer un document

## Description
En tant qu’utilisateur connecté, je veux demander le résumé d’une ressource importée afin d’en retenir les idées principales.

## Requirements
- **E04-REQ-08:** WHEN une personne demande un résumé, le système shall générer celui-ci depuis les passages de la ressource choisie.
- **E04-REQ-08:** IF la génération échoue, THEN le système shall conserver la ressource et proposer de réessayer.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Le résumé vient uniquement du document sélectionné.
- Le résumé est affiché séparément du texte d’origine.
- Pour le document D2 du jeu validé, le résumé mentionne le plafond de 30 euros, le reçu obligatoire et la date limite du 10 ; aucun de ces faits n’est contredit et aucune information externe n’est ajoutée.
- Après une erreur, la personne peut relancer sans perdre la ressource.

Verify: demander le résumé d’une ressource prête, puis vérifier l’état de reprise après erreur.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#résumer-un-document`
- architecture — `docs/architecture-technique.md`, AD-4, AD-5


