---
id: 10
type: story
title: "Vérifier la qualité sur le jeu d’essai"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-11", "E04-REQ-12"]
okrs: ["OKR-1"]
invariants: ["INV-3", "INV-4"]
context: ["_bmad-output/nexamind-ai/prd-nexamind-ai.md", "docs/architecture-technique.md", "docs/jeu-essai-rag.md"]
after: [6, 7, 8, 9]
refined: true
hitl: true
risk: high
---

# Vérifier la qualité sur le jeu d’essai

## Description
En tant que responsable du MVP, je veux vérifier les réponses sur un jeu de questions afin de savoir si l’assistant respecte les seuils attendus.

## Requirements
- **E04-REQ-11 (OKR-1):** WHEN les 10 questions avec réponse sont exécutées, le système shall permettre de compter les réponses liées à un passage pertinent.
- **E04-REQ-12 (OKR-1):** WHEN les 5 questions sans réponse sont exécutées, le système shall permettre de compter les refus sans information inventée.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Le jeu de 10 questions avec réponse permet de vérifier un minimum acceptable de 7 réponses appuyées.
- Le jeu de 5 questions sans réponse permet de vérifier un minimum acceptable de 4 refus corrects.
- Les sources affichées justifient chaque réponse comptée comme appuyée.
- Le rapport distingue les seuils acceptables (7/10 et 4/5) des cibles (9/10 et 5/5) définies par le PRD.
- Le résultat est non concluant tant que le jeu validé et sa version de corpus ne sont pas renseignés.

Verify: exécuter les deux jeux de questions et noter les résultats face aux seuils 7/10 et 4/5.

## References
- prd — `_bmad-output/nexamind-ai/prd-nexamind-ai.md`, OKR-1
- architecture — `docs/architecture-technique.md`, AD-4, AD-6


