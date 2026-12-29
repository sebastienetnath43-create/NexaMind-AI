# Jeu de démonstration

Documents fictifs, sans donnée réelle. Leur texte vient du corpus validé dans [jeu-essai-rag.md](../jeu-essai-rag.md) ; `tests/demo-corpus.test.ts` vérifie qu’il reste identique.

## `corpus/` — à ajouter dans l’application

| Fichier | Format | Un mot à rechercher |
|---|---|---|
| `D1-accueil-nouvelles-recrues.txt` | Texte | Camille |
| `D2-remboursements.md` | Markdown | plafond |
| `D3-assistance-informatique.md` | Markdown | incident |
| `D4-rituels-de-projet.txt` | Texte | sprint |
| `D5-travail-a-distance.pdf` | PDF texte | calendrier |

## `essais/` — pour vérifier « Mettre à jour »

- `D2-remboursements-version-2.md` : remplace D2 ; le plafond passe de 30 à 35 euros. Remettre ensuite `corpus/D2-remboursements.md` : le jeu d’évaluation attend 30 euros.
- `pdf-illisible.pdf` : doit être refusé, en gardant l’ancienne version.

## Vecteurs

Ces fichiers ne contiennent que du texte. Les vecteurs du jeu de démonstration relèvent de la séquence 9. À noter : le bouton d’ajout de l’application lance déjà l’indexation par Gemini quand sa clé est configurée.
