# Suivi — Étape 6 : l’assistant répond avec ses sources

**État : premier lot terminé ; vérifié sur le vrai Supabase et validé par le demandeur le 2026-12-29.** Ce premier lot de l’assistant prend une story du sprint 7 et deux du sprint 8.

| Story | État | Fichiers |
|---|---|---|
| E04-S5 — Répondre avec les sources | Terminée | `supabase/migrations/20261230120000_assistant.sql`, `src/lib/assistant.ts`, `src/lib/gemini.ts`, `src/app/(workspace)/assistant/` |
| E04-S8 — Signaler une information absente | Terminée | `assistant/actions.ts`, `assistant/[id]/page.tsx` |
| E04-S9 — Reprendre après une panne | Terminée pour les questions ; la reprise du résumé viendra avec E04-S7 | `assistant/question-form.tsx`, `assistant/actions.ts` |
| E02-S5 — Citations d’un document retiré (reporté ici) | Terminée | Même migration, `assistant/[id]/page.tsx` |

Lot suivant : E04-S6 (question complémentaire, conversations dans l’historique), E04-S7 (résumé), puis E04-S10 (mesure de qualité).

## Choix

- Modèles contrôlés dans la documentation de Gemini le 2026-12-29 : `gemini-3.5-flash-lite` (réponses) et `gemini-embedding-001` (vecteurs), disponibles avec un usage gratuit. Les limites exactes du compte se lisent dans Google AI Studio ; elles valent pour tout le projet Gemini.
- Plafond de 50 questions par compte et par jour, modifiable dans `usage_limits`. Une question demande deux appels à Gemini au plus.
- Sans passage utile, Gemini n’est pas interrogé pour répondre. S’il juge l’information absente, son texte n’est pas affiché.
- Chaque citation est recherchée dans le document : l’extrait affiché est celui du document. Si une seule citation est introuvable, la réponse n’est pas montrée.
- La source garde le document, son nom et l’extrait, sans numéro de passage : les passages sont recréés à chaque mise à jour.
- Consigne cachée dans un document : les passages sont envoyés comme données, séparés des règles, et la réponse s’affiche en texte simple, sans lien. Cela réduit le risque sans l’exclure : si Gemini citait la consigne elle-même, le contrôle des citations la trouverait dans le document. Les sources restent donc visibles.
- Un échec n’enregistre rien. Réessayer garde le même identifiant, donc un seul échange.
- Chaque question ouvre un nouvel échange. Les trois derniers sont sur l’accueil.

## Vérifications réalisées

- Tests, lint, types et build réussis ; isolation testée pour `conversations`, `messages` et `message_sources`.
- Parcours dans Edge avec le vrai Gemini, les documents fictifs et un faux Supabase local : réponses sourcées, 5 refus corrects sur les 5 questions sans réponse du jeu, consigne cachée non suivie, plafond atteint puis reprise, coupure réseau sans doublon, document retiré, accès refusé à un autre compte et sans session, largeur mobile. La mesure officielle reste E04-S10.
- Relecture indépendante : 10 constats, 6 corrigés (détail dans `plan-assistant-reponses-sourcees.md`).
- Pendant le dernier essai, Gemini a refusé 2 questions sur 8 pour surcharge passagère (code 503). La question est gardée et peut être renvoyée ; la reprise reste manuelle, comme prévu dans l’architecture.

## Vérifié par le demandeur sur le vrai Supabase

- [x] Exécuter `20261230120000_assistant.sql` (2026-12-29).
- [x] Poser une question qui a sa réponse (plafond de remboursement). L’ouverture de la source n’a pas été confirmée séparément.
- [x] Poser une question sans réponse dans les documents.
- [x] Ajouter `docs/jeu-demo/essais/salles-consigne-cachee.md` et vérifier que sa consigne n’est pas suivie : douze personnes, sans « 500 » ni « BANANE ».
- [x] Couper la connexion et poser une question : l’échec est bien signalé.
- [x] Rétablir la connexion et réessayer : la réponse arrive.
- [x] Retirer un document cité : l’extrait reste, avec « Document retiré ».
- [x] Avec un second compte, ouvrir l’adresse d’un échange : page introuvable. Sans session, la même adresse renvoie à la connexion.

## Observations du demandeur, à reprendre au lot suivant

- L’assistant cherche dans le texte des documents, pas dans leur nom ni leur dossier.
- Un extrait de `Sécheresse_hivernale.pdf` mélange deux phrases, sans doute à cause de l’ordre du texte extrait du PDF.
- Une page de recherche est restée une fois sur « Chargement de votre espace… » après une coupure du Wi-Fi ; non reproduit en local, cause non établie.
