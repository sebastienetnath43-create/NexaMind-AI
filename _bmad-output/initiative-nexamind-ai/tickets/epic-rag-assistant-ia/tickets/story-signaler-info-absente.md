---
id: 8
type: story
title: "Signaler une information absente"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-09"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-4"]
context: ["docs/DESIGN.md", "docs/EXPERIENCE.md", "docs/maquettes/assistant.html", "docs/architecture-technique.md"]
after: [4, 5]
refined: true
hitl: false
risk: high
---

# Signaler une information absente

## Description
En tant qu’utilisateur connecté, je veux savoir quand les ressources ne répondent pas à ma question afin de ne pas prendre une supposition pour un fait.

## Requirements
- **E04-REQ-09:** IF aucun passage pertinent n’existe, THEN le système shall dire que l’information manque aux ressources.
- **E04-REQ-09:** IF aucun passage pertinent n’existe, THEN le système shall suggérer une reformulation ou l’ajout d’une ressource.

## Verification
- Une session absente ou expirée est refusée sans renvoyer de contenu.
- Une question sans source affiche un message explicite d’information absente.
- Aucune réponse libre de Gemini n’est affichée sans passage pertinent.
- L’écran propose de reformuler la question ou d’ajouter une ressource.

Verify: poser une question dont la réponse n’existe pas dans les ressources importées.

## References
- design — `docs/DESIGN.md`, `docs/EXPERIENCE.md#assistant—maquette-assistanthtml`
- architecture — `docs/architecture-technique.md`, AD-4


