-- Indexation liée au bon fichier : à exécuter une seule fois dans l'éditeur SQL de Supabase,
-- après 20261231120000_index_failures.sql. En cas d'erreur, rien n'est appliqué.
begin;

-- L'application indique le fichier dont elle a lu le texte. S'il a été remplacé entre-temps, les vecteurs
-- sont refusés : ils décrivent l'ancien texte. La ressource est réservée pendant l'enregistrement.
drop function public.save_passage_embeddings(uuid, jsonb);
create function public.save_passage_embeddings(target_resource uuid, expected_path text, embeddings jsonb) returns integer
  language plpgsql set search_path = ''
as $$
declare
  v_remaining integer;
  v_path text;
begin
  select storage_path into v_path from public.resources where id = target_resource for update;
  if v_path is null or v_path is distinct from expected_path then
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
revoke all on function public.save_passage_embeddings(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.save_passage_embeddings(uuid, text, jsonb) to service_role;

commit;
