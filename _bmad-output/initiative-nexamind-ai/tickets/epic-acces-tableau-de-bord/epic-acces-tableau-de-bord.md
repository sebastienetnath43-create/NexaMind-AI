---
type: epic
title: "Accès et tableau de bord"
parent: initiative-nexamind-ai
covers: ["CAP-1"]
okrs: ["OKR-2"]
invariants: ["INV-1"]
sources: ["_bmad-output/nexamind-ai/prd-nexamind-ai.md", "docs/EXPERIENCE.md", "docs/DESIGN.md", "docs/architecture-technique.md"]
refined: true
status: done
risk: low
---

# E01 — Accès et tableau de bord

## Description
Un visiteur peut ouvrir NexaMind, créer un compte ou se connecter ; une session valide donne accès à un tableau de bord protégé.

## Outcome
Un utilisateur rejoint son espace de travail sans exposer de page interne à une personne déconnectée.

## Invariants
- **INV-1 — Accès protégé :** Le système shall refuser les fonctions et contenus internes aux personnes sans session valide.

## Requirements
- **E01-REQ-01 :** WHEN un visiteur ouvre NexaMind, le système shall afficher une page de départ avec les accès connexion et inscription.
- **E01-REQ-02 :** WHEN un visiteur soumet des informations valides, le système shall créer son compte et respecter le réglage de confirmation d’adresse de Supabase Auth avant d’ouvrir une session.
- **E01-REQ-03 :** IF la création ou la connexion échoue, THEN le système shall afficher une explication et permettre de corriger ou réessayer.
- **E01-REQ-04 :** WHEN un utilisateur connecté ouvre l’accueil, le système shall afficher le tableau de bord.
- **E01-REQ-05 :** IF une personne sans session ouvre une page interne, THEN le système shall la rediriger vers la connexion.
- **E01-REQ-06 (OKR-2) :** WHEN un parcours d’accès se termine, le système shall permettre de vérifier sa réussite dans le navigateur sans erreur bloquante.
- **E01-REQ-07 :** WHEN un utilisateur inscrit soumet des identifiants valides, le système shall ouvrir une session.
- **E01-REQ-08 :** WHEN une personne demande à récupérer son compte, le système shall confirmer la demande sans révéler si l’adresse est inscrite.

## Story Coverage Matrix
| Story | Slice | Requirements Covered | Binding Invariants | OKRs Moved |
|---|---|---|---|---|
| E01-S1 | Page de départ NexaMind | 01 | INV-1 | OKR-2 |
| E01-S2 | Inscription | 02–03 | INV-1 | OKR-2 |
| E01-S4 | Connexion | 07, 03 | INV-1 | OKR-2 |
| E01-S5 | Récupération du compte | 08 | INV-1 | OKR-2 |
| E01-S3 | Tableau de bord protégé | 04–06 | INV-1 | OKR-2 |

## Done when
- Les parcours d’inscription, de connexion et d’accès protégé sont vérifiables dans le navigateur.
- Les pages internes refusent une session absente ou terminée.

## Boundaries
- Non-goal : rôles d’équipe, SSO et permissions fines.

## References
- prd — `_bmad-output/nexamind-ai/prd-nexamind-ai.md`, CAP-1
- ux — `docs/DESIGN.md`, `docs/EXPERIENCE.md#écrans-et-contenu`
- architecture — `docs/architecture-technique.md`, AD-1, AD-5
