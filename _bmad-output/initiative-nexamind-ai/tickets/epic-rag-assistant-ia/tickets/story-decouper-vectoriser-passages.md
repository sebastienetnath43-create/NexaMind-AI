---
id: 2
type: story
title: "Découper le texte en passages"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-02"]
okrs: ["OKR-1"]
invariants: ["INV-1"]
context: ["docs/architecture-technique.md"]
after: [1]
refined: true
hitl: false
risk: high
---

# Découper et vectoriser les passages

## Description
En tant qu’utilisateur connecté, je veux que le texte soit découpé en passages ordonnés afin que chaque partie puisse ensuite être indexée.

## Requirements
- **E04-REQ-02:** WHEN le texte est prêt, le système shall le découper en passages ordonnés.
- **E04-REQ-02:** IF le texte est vide ou inexploitable, THEN le système shall refuser de marquer le document comme prêt.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Un document de plusieurs paragraphes produit des passages ordonnés.
- Après traitement, l’interface affiche le nombre de passages créés.
- Un fichier vide ou sans texte exploitable reste en échec et explique le problème.

Verify: préparer un document de plusieurs paragraphes puis un document vide et vérifier les passages et les états.

## References
- architecture — `docs/architecture-technique.md`, AD-2, AD-4, AD-6


