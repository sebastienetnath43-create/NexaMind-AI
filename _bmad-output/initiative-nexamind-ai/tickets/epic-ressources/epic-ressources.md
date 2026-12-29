---
type: epic
title: "Ressources documentaires"
parent: initiative-nexamind-ai
covers: ["CAP-2"]
okrs: ["OKR-2"]
invariants: ["INV-1", "INV-RES-1"]
sources: ["_bmad-output/nexamind-ai/prd-nexamind-ai.md", "docs/EXPERIENCE.md", "docs/DESIGN.md", "docs/architecture-technique.md"]
after: ["epic-acces-tableau-de-bord"]
refined: true
status: done
risk: medium
---

# E02 — Ressources documentaires

## Description
Une personne connectée ajoute, consulte et organise des fichiers `.txt`, `.md` et PDF texte dans son espace privé.

## Outcome
Les ressources utiles sont visibles et consultables par les personnes connectées.

## Invariants
- **INV-1 — Accès protégé :** Le système shall refuser les fonctions et contenus internes aux personnes sans session valide.
- **INV-RES-1 — Espace privé :** Chaque compte shall consulter et gérer uniquement les ressources de son espace.

## Requirements
- **E02-REQ-01 :** WHEN une personne connectée ajoute un fichier `.txt`, `.md` ou PDF texte, le système shall l’enregistrer et montrer son état.
- **E02-REQ-02 :** IF un fichier est d’un format non pris en charge ou dépasse la limite, THEN le système shall le refuser avec une explication.
- **E02-REQ-03 :** WHEN une personne ouvre la liste, le système shall montrer nom, type, date et état des ressources.
- **E02-REQ-04 :** WHEN une personne ouvre une ressource, le système shall montrer son contenu et permettre le retour à la liste.
- **E02-REQ-05 :** WHEN une personne confirme un nouveau nom, le système shall afficher ce nom dans la liste et le détail.
- **E02-REQ-06 (OKR-2) :** WHEN une personne termine l’ajout et la consultation, le système shall rendre le parcours vérifiable dans le navigateur.
- **E02-REQ-07 :** WHEN une personne confirme le retrait d’une ressource, le système shall retirer cette ressource de la liste.
- **E02-REQ-08 :** WHEN une personne confirme le retrait, le système shall supprimer le fichier et ses passages/vecteurs, garder les extraits des citations historiques et signaler les anciens résultats comme indisponibles.
- **E02-REQ-09 :** WHEN une personne crée, renomme ou supprime un dossier, le système shall mettre la liste à jour et garder les documents d’un dossier supprimé.
- **E02-REQ-10 :** WHEN une personne range un document, le système shall l’afficher dans le dossier choisi et dans aucun autre.
- **E02-REQ-11 :** WHEN une personne remplace le fichier d’un document, le système shall garder son nom, son dossier et son adresse, remplacer son texte et afficher la date de mise à jour.
- **E02-REQ-12 :** IF le nouveau fichier est refusé ou illisible, THEN le système shall l’expliquer et garder l’ancienne version intacte.
- **E02-REQ-13 :** Le projet shall fournir le corpus fictif validé en fichiers `.txt`, `.md` et PDF texte, sans vecteurs.

## Story Coverage Matrix
| Story | Slice | Requirements Covered | Binding Invariants | OKRs Moved |
|---|---|---|---|---|
| E02-S1 | Ajouter un fichier accepté | 01–02 | INV-1, INV-RES-1 | OKR-2 |
| E02-S2 | Parcourir les ressources | 03 | INV-1, INV-RES-1 | OKR-2 |
| E02-S3 | Lire le détail | 04, 06 | INV-1, INV-RES-1 | OKR-2 |
| E02-S4 | Renommer | 05 | INV-1, INV-RES-1 | OKR-2 |
| E02-S5 | Retirer avec confirmation | 07–08 | INV-1, INV-RES-1 | OKR-2 |
| E02-S6 | Gérer des dossiers | 09 | INV-1, INV-RES-1 | OKR-2 |
| E02-S7 | Ranger un document | 10 | INV-1, INV-RES-1 | OKR-2 |
| E02-S8 | Mettre à jour un document | 11–12 | INV-1, INV-RES-1 | OKR-2 |
| E02-S9 | Préparer le jeu de démonstration | 13 | INV-RES-1 | OKR-2 |

## Done when
- Les formats `.txt`, `.md` et PDF texte sont ajoutables et consultables.
- Le renommage, la mise à jour et le retrait sont visibles dans l’interface.

## Boundaries
- Non-goal : OCR, sous-dossiers et catégories. Les actions d’organisation sont renommer, retirer et ranger dans un dossier. Mettre à jour remplace le fichier ; les versions précédentes ne sont pas conservées.

## References
- prd — `_bmad-output/nexamind-ai/prd-nexamind-ai.md`, CAP-2
- ux — `docs/DESIGN.md`, `docs/EXPERIENCE.md#parcours-clés`, `docs/EXPERIENCE.md#écrans-et-contenu`
- architecture — `docs/architecture-technique.md`, AD-1, AD-3, AD-5
