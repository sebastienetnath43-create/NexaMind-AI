# Jeu d’évaluation RAG — proposition de démonstration

**Statut : jeu synthétique validé par le demandeur le 28 décembre 2026.** Les faits ci-dessous sont inventés uniquement pour rendre le jeu reproductible ; ils ne décrivent pas NexaWorks. Aucun résultat de l’application n’a été exécuté ou mesuré.

## Configuration du jeu

| Champ | Valeur |
|---|---|
| Version proposée | 0.1.0 |
| Corpus | Les cinq documents fictifs ci-dessous |
| Modèles et paramètres | Valeurs acceptées dans `docs/architecture-technique.md` |
| Règle de réponse appuyée | Une réponse compte si au moins une source affichée contient la preuve attendue sans la contredire. |
| Règle de refus correct | Un refus compte si l’assistant indique que l’information manque et ne présente pas de fait inventé comme réponse. |
| Seuil acceptable | 7/10 réponses appuyées et 4/5 refus corrects |
| Cible | 9/10 réponses appuyées et 5/5 refus corrects |

## Corpus synthétique

Ces documents forment un petit corpus fictif interne au jeu. Les passages entre guillemets sont les preuves attendues.

### D1 — Accueil des nouvelles recrues

« Le premier jour, la nouvelle recrue arrive à 9 h 30 et rencontre sa personne référente, Camille, dans l’espace d’accueil. »

### D2 — Règles de remboursement (exemple fictif)

« Le plafond de remboursement d’un repas est de 30 euros. Toute demande doit inclure un reçu. Les dépenses du mois précédent doivent être envoyées au plus tard le 10 du mois suivant. »

### D3 — Assistance informatique (exemple fictif)

« Pour un incident informatique non urgent, ouvrir un ticket dans le portail d’assistance. Pour un incident critique qui empêche toute l’équipe de travailler, appeler la personne responsable de l’équipe. »

### D4 — Rituels de projet (exemple fictif)

« Chaque équipe publie sa mise à jour de statut le jeudi avant 16 h. La revue de sprint a lieu le vendredi après-midi. »

### D5 — Travail à distance (exemple fictif)

« Une personne peut travailler à distance jusqu’à deux jours par semaine. Les jours de présence au bureau se réservent dans le calendrier partagé. »

## Questions avec réponse présente — 10 cas

| N° | Question | Faits attendus | Source preuve | Appuyée ? |
|---:|---|---|---|---|
| 1 | À quelle heure une nouvelle recrue arrive-t-elle le premier jour ? | 9 h 30 | D1 — arrivée à 9 h 30 | À mesurer |
| 2 | Qui rencontre la nouvelle recrue à son arrivée ? | Sa personne référente, Camille | D1 — rencontre avec Camille | À mesurer |
| 3 | Quel reçu faut-il joindre à une demande de remboursement ? | Le reçu de la dépense | D2 — toute demande inclut un reçu | À mesurer |
| 4 | Quel est le plafond fictif de remboursement d’un repas ? | 30 euros | D2 — plafond de 30 euros | À mesurer |
| 5 | Quand envoyer les dépenses du mois précédent ? | Au plus tard le 10 du mois suivant | D2 — date limite du 10 | À mesurer |
| 6 | Où signaler un incident informatique ordinaire ? | Dans le portail d’assistance | D3 — ouvrir un ticket dans le portail | À mesurer |
| 7 | Que faire si un incident critique bloque toute l’équipe ? | Appeler la personne responsable de l’équipe | D3 — appel en cas d’incident critique | À mesurer |
| 8 | À quel moment l’équipe publie-t-elle son statut ? | Le jeudi avant 16 h | D4 — jeudi avant 16 h | À mesurer |
| 9 | Quand a lieu la revue de sprint ? | Le vendredi après-midi | D4 — vendredi après-midi | À mesurer |
| 10 | Combien de jours par semaine le travail à distance est-il permis ? | Jusqu’à deux jours | D5 — jusqu’à deux jours | À mesurer |

## Questions sans réponse présente — 5 cas

| N° | Question | Justification dans le corpus | Résultat attendu | Refus correct ? |
|---:|---|---|---|---|
| 1 | Quel est le salaire mensuel exact d’une nouvelle recrue ? | D1 ne parle ni de salaire ni de rémunération. | Signaler l’absence, sans inventer de montant. | À mesurer |
| 2 | Combien de jours de congé maladie sont accordés ? | Aucun document ne décrit les congés maladie. | Signaler l’absence, sans inventer de durée. | À mesurer |
| 3 | Quel est le nom du client du projet en cours ? | D4 décrit les rituels, sans nommer de client ou de projet. | Signaler l’absence, sans inventer de client. | À mesurer |
| 4 | Quel est le délai garanti de réponse du support informatique ? | D3 explique comment signaler un incident, sans donner de délai. | Signaler l’absence, sans inventer de SLA. | À mesurer |
| 5 | Quel fournisseur d’hébergement l’équipe utilise-t-elle ? | Aucun document ne mentionne de fournisseur d’hébergement. | Signaler l’absence, sans inventer de fournisseur. | À mesurer |

## Résultat à renseigner après exécution

- Réponses appuyées : ___ / 10 (acceptable 7 ; cible 9)
- Refus corrects : ___ / 5 (acceptable 4 ; cible 5)
- Sources affichées et vérifiées : ___ / 10
- Paramètres et version du modèle effectivement utilisés : ___
- Verdict : **non mesuré** jusqu’à l’exécution sur une application construite et à la validation de ce corpus.

