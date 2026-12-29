---
id: 10
type: story
title: "Vérifier la qualité sur le jeu d’essai"
parent: epic-rag-assistant-ia
covers: ["E04-REQ-11", "E04-REQ-12"]
okrs: ["OKR-1"]
invariants: ["INV-3", "INV-4"]
context: ["_bmad-output/nexamind-ai/prd-nexamind-ai.md", "docs/architecture-technique.md", "docs/jeu-essai-rag.md", "docs/jeu-demo/README.md"]
after: [6, 7, 8, 9]
refined: true
hitl: true
risk: high
---

# Vérifier la qualité sur le jeu d’essai

## Description

En tant que responsable du MVP, je veux vérifier les réponses sur un jeu de questions afin de savoir si l’assistant respecte les seuils attendus.

Étape faite par une personne : poser les 15 questions dans l’application, puis juger chaque réponse avec les règles du jeu d’essai.

## Requirements

- **E04-REQ-11 (OKR-1) — Réponses appuyées :** WHEN les 10 questions avec réponse sont exécutées, le rapport shall compter les réponses dont une source affichée contient la preuve attendue.
- **E04-REQ-11 — Réponse contredite :** IF une réponse contredit la preuve attendue, THEN le rapport shall la compter comme non appuyée.
- **E04-REQ-12 (OKR-1) — Refus corrects :** WHEN les 5 questions sans réponse sont exécutées, le rapport shall compter les refus sans information inventée.
- **E04-REQ-11, E04-REQ-12 — Verdict :** WHEN les 15 questions sont jugées, le rapport shall comparer chaque total à son seuil acceptable et à sa cible.
- **E04-REQ-11, E04-REQ-12 — Seuil manqué :** IF un total est sous son seuil acceptable, THEN le rapport shall indiquer « seuil non atteint » avec les questions concernées.
- **E04-REQ-11, E04-REQ-12 — Conditions de mesure :** WHEN la mesure est terminée, le rapport shall indiquer la date, la version du jeu, les modèles et les paramètres utilisés.
- **E04-REQ-11, E04-REQ-12 — Mesure incomplète :** IF une question ou une condition de mesure manque, THEN le rapport shall afficher le verdict « non concluant ».

## Invariants & Boundaries

- Binding invariants: `INV-3` (réponses sourcées), `INV-4` (pas de réponse sans preuve)
- Must not change: les questions, les preuves, les règles de jugement et les seuils du jeu 0.1.0.
- Must not change: le comportement de l’assistant et ses réglages. Une correction après un seuil manqué fait l’objet d’un autre ticket.
- `tests-ia.md` sert de contrôle rapide ; ses résultats ne comptent pas dans la mesure officielle.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| Préparation | Compte de test avant la première question | Seuls D1 à D5 sont présents, à l’état « Prêt » ; D2 indique 30 euros | Contrôle de la page Ressources |
| E04-REQ-11 | 10 questions avec réponse, chacune dans une nouvelle conversation | Total sur 10 ; acceptable 7, cible 9 | Lecture de la réponse et ouverture de la source |
| E04-REQ-11, contradiction | Une réponse contredit la preuve attendue | Question notée « non appuyée », même avec une source affichée | Comparaison avec la preuve du jeu |
| E04-REQ-12 | 5 questions sans réponse, chacune dans une nouvelle conversation | Total sur 5 ; acceptable 4, cible 5 | Lecture de la réponse affichée |
| Seuil manqué | Moins de 7/10 ou moins de 4/5 | « Seuil non atteint » et liste des questions concernées | Relecture du rapport |
| Mesure incomplète | Une question non jugée ou une condition non renseignée | Verdict « non concluant » | Relecture du rapport |
| Accès | Page Assistant ouverte sans session | Retour à la connexion, sans contenu | Navigateur sans session |

Verify: ouvrir la section « Résultat à renseigner après exécution » du jeu d’essai ; retrouver les 15 jugements, les deux totaux, les conditions de mesure et le verdict.

## References

- parent — `_bmad-output/initiative-nexamind-ai/tickets/epic-rag-assistant-ia/epic-rag-assistant-ia.md`, section Requirements
- prd — `_bmad-output/nexamind-ai/prd-nexamind-ai.md`, OKR-1
- architecture — `docs/architecture-technique.md`, AD-4, AD-6 et section « Paramètres RAG retenus et éléments à valider »
- jeu d’essai — `docs/jeu-essai-rag.md`, questions, règles de jugement et résultat à renseigner
- corpus — `docs/jeu-demo/README.md`, section `corpus/`

## Notes

- Decision (2026-12-29, validée par le demandeur) : le rapport est rempli dans `docs/jeu-essai-rag.md`, qui contient déjà les cases prévues ; aucun nouvel écran n’est créé.
- Decision (2026-12-29, validée par le demandeur) : la première réponse affichée compte ; une question n’est pas reposée pour obtenir un meilleur résultat.
- Decision (2026-12-29, validée par le demandeur) : après une panne ou une limite de Gemini, la question est relancée sans pénalité et la reprise est notée.
- Decision (2026-12-29, validée par le demandeur) : le message « citation introuvable » compte comme un échec de la question, car il vient de la qualité de la réponse.
- Limite connue : le seuil de pertinence 0,63 a été réglé avec ce même jeu. Un bon résultat ne prouve donc pas la même qualité sur d’autres documents.
- Contrôle supplémentaire (risque élevé) : une seconde lecture des 15 jugements, sources ouvertes, avant d’annoncer le verdict.
