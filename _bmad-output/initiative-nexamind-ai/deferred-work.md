- source_plan: `plan-corrections-relecture-pdf-delais.md`
  summary: Une panne de Supabase pendant la vérification de la session affiche « Votre session a expiré » au lieu d’un service indisponible.
  evidence: `getClaims` renvoie la même forme d’erreur dans les deux cas ; `src/lib/supabase/server.ts` et `proxy.ts` ne les distinguent pas, alors que `docs/EXPERIENCE.md` demande deux messages. Existait avant 4cf8ec9.
- source_plan: `plan-corrections-relecture-pdf-delais.md`
  summary: Une création de dossier, un renommage ou une recherche dont la réponse se perd est annoncé comme refusé, alors qu’il a pu réussir.
  evidence: `folder-actions.ts`, `actions.ts` et `recherche/actions.ts` ne traitent pas à part une erreur sans code, contrairement à `replace-action.ts`. Existait avant 4cf8ec9.
- source_plan: `plan-corrections-relecture-pdf-delais.md`
  summary: Quand la vérification de la session est abandonnée après 10 secondes, le renouvellement continue en arrière-plan ; s’il réussit, le navigateur ne reçoit pas les nouveaux cookies.
  evidence: `withSessionTimeout` n’arrête pas la demande d’auth-js. L’effet dépend de la tolérance de Supabase pour un jeton déjà utilisé, non vérifiée.
- source_plan: `plan-echec-indexation-visible.md`
  summary: Un fichier remplacé juste entre la dernière vérification et l’enregistrement des vecteurs pourrait recevoir ceux de l’ancien texte.
  evidence: `indexResource` compare `storage_path` avant d’appeler `save_passage_embeddings`, qui ne reçoit pas ce chemin. Fenêtre très courte ; existait avant 4cf8ec9.
