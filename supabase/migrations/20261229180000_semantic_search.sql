-- Recherche par le sens : à exécuter une seule fois dans l'éditeur SQL de Supabase,
-- après 20261229150000_search_history.sql. En cas d'erreur, rien n'est appliqué.
begin;

-- 1. Chaque passage reçoit un vecteur de 768 nombres calculé par Gemini.
create extension if not exists vector with schema extensions;
-- Pas d'index vectoriel : un espace contient peu de passages, et la comparaison directe
-- ne manque aucun résultat.
alter table public.resource_passages add column embedding extensions.vector(768);

-- Vrai quand tous les passages du document ont leur vecteur. Écrit par le serveur uniquement.
alter table public.resources add column indexed boolean not null default false;

create function public.reset_resource_indexed() returns trigger
  language plpgsql set search_path = ''
as $$
begin
  new.indexed := false;
  return new;
end;
$$;
revoke all on function public.reset_resource_indexed() from public, anon, authenticated;

-- Un nouveau texte crée de nouveaux passages, sans vecteur.
create trigger reset_indexed_before_content
  before update of content on public.resources
  for each row execute function public.reset_resource_indexed();

-- 2. Enregistre un lot de vecteurs et renvoie le nombre de passages restants.
--    Relancer un lot remplace les vecteurs, sans créer de doublon.
create function public.save_passage_embeddings(target_resource uuid, embeddings jsonb) returns integer
  language plpgsql set search_path = ''
as $$
declare
  v_remaining integer;
begin
  update public.resource_passages p
  set embedding = (item ->> 'embedding')::extensions.vector
  from jsonb_array_elements(embeddings) as item
  where p.resource_id = target_resource and p.position = (item ->> 'position')::integer;

  select count(*) into v_remaining from public.resource_passages p
  where p.resource_id = target_resource and p.embedding is null;

  if v_remaining = 0 then
    update public.resources set indexed = true where id = target_resource and status = 'ready';
  end if;
  return v_remaining;
end;
$$;
revoke all on function public.save_passage_embeddings(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.save_passage_embeddings(uuid, jsonb) to service_role;

-- 3. L'historique garde la façon dont les résultats ont été trouvés.
alter table public.searches add column used_meaning boolean not null default false;
grant insert (used_meaning) on public.searches to authenticated;
alter table public.search_results add column by_meaning boolean not null default false;

-- 4. Recherche combinée : par mots, et par le sens quand un vecteur est fourni.
drop function public.search_resources(text);
create function public.search_resources(
  search_query text,
  query_embedding extensions.vector default null,
  min_similarity double precision default 0.63
) returns uuid
  language plpgsql set search_path = ''
as $$
declare
  v_query text := btrim(regexp_replace(search_query, '\s+', ' ', 'g'));
  v_terms tsquery[];
  v_any tsquery;
  v_search_id uuid;
begin
  insert into public.searches (query, used_meaning) values (v_query, query_embedding is not null)
  returning id into v_search_id;

  -- Un terme par mot utile ; « de », « la », etc. sont ignorés.
  select array_agg(term::tsquery), coalesce(string_agg(term, ' | '), '')::tsquery into v_terms, v_any
  from (
    select '''' || replace(replace(lexeme, '\', '\\'), '''', '''''') || '''' as term
    from unnest(tsvector_to_array(to_tsvector('public.french_unaccent', v_query))) as lexeme
  ) as terms;

  insert into public.search_results (search_id, position, resource_id, resource_name, excerpt, by_meaning)
  with by_words as (
    -- Chaque mot doit être dans le nom du document ou dans l'un de ses passages.
    select r.id,
      row_number() over (order by n.name_search @@ v_any desc, coalesce(best.rank, 0) desc, r.created_at desc, r.id) as place,
      coalesce(best.content, (
        select p.content from public.resource_passages p where p.resource_id = r.id order by p.position limit 1
      )) as passage
    from public.resources r
    cross join lateral (
      select to_tsvector('public.french_unaccent', translate(r.name, '_.-', '   ')) as name_search
    ) as n
    left join lateral (
      select p.content, ts_rank(p.search, v_any) as rank
      from public.resource_passages p
      where p.resource_id = r.id and p.search @@ v_any
      order by 2 desc, p.position limit 1
    ) as best on true
    where r.status = 'ready' and v_terms is not null and not exists (
      select 1 from unnest(v_terms) as term
      where not n.name_search @@ term and not exists (
        select 1 from public.resource_passages p where p.resource_id = r.id and p.search @@ term
      )
    )
  ), similar_passages as materialized (
    select p.resource_id, p.position, 1 - (p.embedding operator(extensions.<=>) query_embedding) as similarity
    from public.resource_passages p
    join public.resources r on r.id = p.resource_id and r.status = 'ready'
    where query_embedding is not null and p.embedding is not null
  ), best_similar as (
    select distinct on (s.resource_id) s.resource_id, s.position, s.similarity
    from similar_passages s
    where s.similarity >= min_similarity
    order by s.resource_id, s.similarity desc, s.position
  ), by_meaning as (
    select b.resource_id as id, row_number() over (order by b.similarity desc, b.resource_id) as place, p.content as passage
    from best_similar b
    join public.resource_passages p on p.resource_id = b.resource_id and p.position = b.position
  ), found as (
    -- Fusion par rang : un document bien placé dans les deux listes passe devant.
    select r.id, r.name, r.created_at, w.id is null as only_meaning,
      coalesce(w.passage, m.passage) as passage,
      coalesce(1.0 / (60 + w.place), 0) + coalesce(1.0 / (60 + m.place), 0) as score
    from by_words w
    full join by_meaning m on m.id = w.id
    join public.resources r on r.id = coalesce(w.id, m.id)
    order by score desc, only_meaning, r.created_at desc, r.id
    limit 20
  )
  select v_search_id, row_number() over (order by score desc, only_meaning, created_at desc, id), id, name,
    -- Les caractères 2 et 3 entourent les mots trouvés ; l'application les met en évidence.
    ts_headline('public.french_unaccent',
      regexp_replace(translate(passage, chr(2) || chr(3), ''), '\s+', ' ', 'g'), v_any,
      'MinWords=' || case when only_meaning then '44' else '20' end
        || ', MaxWords=45, StartSel="' || chr(2) || '", StopSel="' || chr(3) || '"'),
    only_meaning
  from found;

  return v_search_id;
end;
$$;
revoke all on function public.search_resources(text, extensions.vector, double precision) from public, anon;
grant execute on function public.search_resources(text, extensions.vector, double precision) to authenticated;

commit;
