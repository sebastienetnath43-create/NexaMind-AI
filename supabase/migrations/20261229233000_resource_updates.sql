-- Date de mise à jour des documents : à exécuter une seule fois dans l'éditeur SQL de Supabase,
-- après 20261229230000_folders.sql. En cas d'erreur, rien n'est appliqué.
begin;

-- Vide tant que le fichier d'origine n'a pas été remplacé. Écrite par le serveur uniquement :
-- un compte connecté peut la lire, mais ses droits de modification restent limités au nom et au dossier.
alter table public.resources add column updated_at timestamptz;

commit;
