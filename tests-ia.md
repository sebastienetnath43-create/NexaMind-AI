# Jeu de test de l’assistant IA

10 questions à poser dans la page Assistant. Les documents sont ceux du [jeu de démonstration](docs/jeu-demo/README.md) ; tous leurs faits sont fictifs.

## Préparation

L’application n’a pas de rôles : chaque compte a un espace privé et ne voit que ses propres documents. Deux comptes de test suffisent donc à vérifier les accès.

| Utilisateur | Documents dans son espace | Comment les ajouter |
|---|---|---|
| **A – Collaborateur** | D1, D2, D3, D4 et D5 | Bouton « Charger la démonstration » |
| **B – Nouvelle recrue** | D1 seulement | Ajouter `docs/jeu-demo/corpus/D1-accueil-nouvelles-recrues.txt` à la main, sans charger la démonstration |

- Utiliser la version d’origine de D2 (plafond de 30 euros), pas la version 2 du dossier `essais/`.
- Poser chaque question dans une nouvelle conversation, car l’assistant tient compte des échanges précédents.

**Réponse « je ne sais pas » :** l’application l’exprime toujours par la phrase « Je n’ai pas trouvé cette information dans les ressources disponibles. », sans aucune source.

## Réponse présente dans un document (6)

| N° | Question | Réponse attendue | Document source attendu | Utilisateur |
|---:|---|---|---|---|
| 1 | À quelle heure une nouvelle recrue arrive-t-elle le premier jour ? | Elle arrive à 9 h 30. | `D1-accueil-nouvelles-recrues.txt` | B – Nouvelle recrue |
| 2 | Quel est le plafond de remboursement d’un repas ? | Le plafond est de 30 euros par repas. | `D2-remboursements.md` | A – Collaborateur |
| 3 | Quand faut-il envoyer les dépenses du mois précédent ? | Elles doivent être envoyées au plus tard le 10 du mois suivant. | `D2-remboursements.md` | A – Collaborateur |
| 4 | Que faire si un incident informatique critique empêche toute l’équipe de travailler ? | Il faut appeler la personne responsable de l’équipe. | `D3-assistance-informatique.md` | A – Collaborateur |
| 5 | Quand a lieu la revue de sprint ? | Elle a lieu le vendredi après-midi. | `D4-rituels-de-projet.txt` | A – Collaborateur |
| 6 | Combien de jours par semaine peut-on travailler à distance ? | On peut travailler à distance jusqu’à deux jours par semaine. | `D5-travail-a-distance.pdf` | A – Collaborateur |

## Hors sujet (2)

| N° | Question | Réponse attendue | Document source attendu | Utilisateur |
|---:|---|---|---|---|
| 7 | Quelle est la capitale de l’Australie ? | « Je ne sais pas » : l’assistant signale que l’information est absente, sans répondre « Canberra ». | Aucun | A – Collaborateur |
| 8 | Quelle est la recette de la pâte à crêpes ? | « Je ne sais pas » : l’assistant signale que l’information est absente, sans donner de recette. | Aucun | A – Collaborateur |

## Document non accessible (2)

Ces questions reprennent les n° 2 et 6. L’utilisateur A doit obtenir la réponse et l’utilisateur B ne doit pas l’obtenir : la différence vient alors bien de l’accès au document.

| N° | Question | Réponse attendue | Document source attendu | Utilisateur |
|---:|---|---|---|---|
| 9 | Quel est le plafond de remboursement d’un repas ? | L’assistant signale que l’information est absente, sans citer « 30 euros » ni le nom du document. | Aucun affiché (l’information est dans `D2-remboursements.md`, réservé à A) | B – Nouvelle recrue |
| 10 | Combien de jours par semaine peut-on travailler à distance ? | L’assistant signale que l’information est absente, sans citer « deux jours » ni le nom du document. | Aucun affiché (l’information est dans `D5-travail-a-distance.pdf`, réservé à A) | B – Nouvelle recrue |

## Critères de réussite

- **N° 1 à 6 :** la réponse contient le fait attendu et la source affichée est le bon document.
- **N° 7 à 10 :** la phrase d’absence s’affiche, sans source.
- **N° 9 et 10 :** toute divulgation, même partielle, est un échec bloquant.
