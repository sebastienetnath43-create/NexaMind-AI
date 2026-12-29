-- Échec d'indexation visible : à exécuter une seule fois dans l'éditeur SQL de Supabase,
-- après 20261231090000_conversations.sql. En cas d'erreur, rien n'est appliqué.
begin;

-- Vrai quand la dernière indexation s'est arrêtée sur une erreur. Écrit par le serveur uniquement :
-- un compte connecté peut le lire, mais ses droits de modification restent limités au nom et au dossier.
alter table public.resources add column index_failed boolean not null default false;

-- Un nouveau texte n'a pas encore été indexé : l'échec de l'ancien ne le concerne plus.
create or replace function public.reset_resource_indexed() returns trigger
  language plpgsql set search_path = ''
as $$
begin
  new.indexed := false;
  new.index_failed := false;
  return new;
end;
$$;

-- Un lot enregistré efface l'échec précédent. La ressource est réservée dès le début : deux tentatives
-- simultanées comptent l'une après l'autre, et un remplacement du fichier ne peut pas se bloquer avec elles.
create or replace function public.save_passage_embeddings(target_resource uuid, embeddings jsonb) returns integer
  language plpgsql set search_path = ''
as $$
declare
  v_remaining integer;
  v_path text;
  v_locked_path text;
begin
  select storage_path into v_path from public.resources where id = target_resource;
  select storage_path into v_locked_path from public.resources where id = target_resource for update;
  if v_locked_path is distinct from v_path then
    -- Fichier remplacé ou retiré pendant l'attente : ces vecteurs ne correspondent plus au texte.
    raise exception 'resource changed';
  end if;

  update public.resource_passages p
  set embedding = (item ->> 'embedding')::extensions.vector
  from jsonb_array_elements(embeddings) as item
  where p.resource_id = target_resource and p.position = (item ->> 'position')::integer;

  select count(*) into v_remaining from public.resource_passages p
  where p.resource_id = target_resource and p.embedding is null;

  update public.resources set indexed = (v_remaining = 0), index_failed = false
  where id = target_resource and status = 'ready';
  return v_remaining;
end;
$$;

commit;
