-- Recherche par mots-clés et historique privé : à exécuter une seule fois dans l'éditeur SQL
-- de Supabase, après 20261229120000_private_spaces.sql. En cas d'erreur, rien n'est appliqué.
begin;

-- 1. Recherche en français, sans tenir compte des accents ni des pluriels.
create schema if not exists extensions;
create extension if not exists unaccent with schema extensions;
create text search configuration public.french_unaccent (copy = pg_catalog.french);
alter text search configuration public.french_unaccent
  alter mapping for hword, hword_part, word with extensions.unaccent, pg_catalog.french_stem;

-- 2. Les documents sont découpés en passages : PostgreSQL limite l'index d'un texte à 1 Mo.
create table public.resource_passages (
  resource_id uuid not null references public.resources(id) on delete cascade,
  position integer not null,
  content text not null,
  search tsvector not null generated always as (to_tsvector('public.french_unaccent', content)) stored,
  primary key (resource_id, position)
);
create index resource_passages_search_idx on public.resource_passages using gin (search);

revoke all on public.resource_passages from anon, authenticated;
grant select on public.resource_passages to authenticated;
grant all on public.resource_passages to service_role;

alter table public.resource_passages enable row level security;
create policy "owners can read their passages" on public.resource_passages
  for select to authenticated using (resource_id in (select r.id from public.resources r));

-- Passages de 2 800 caractères (environ 700 tokens) qui se recouvrent de 400 caractères.
-- Le texte est coupé en sections, puis en blocs, pour ne pas le relire à chaque passage.
create function public.refresh_resource_passages() returns trigger
  language plpgsql set search_path = ''
as $$
begin
  delete from public.resource_passages where resource_id = new.id;
  insert into public.resource_passages (resource_id, position, content)
  with sections as materialized (
    select n, substr(new.content, 1 + n * 1200000, 1200400) as section
    from generate_series(0, greatest(ceil((length(new.content) - 400) / 1200000.0)::int, 1) - 1) as n
  ), blocks as materialized (
    select n * 25 + b as n, substr(section, 1 + b * 48000, 48400) as block
    from sections, generate_series(0, greatest(ceil((length(section) - 400) / 48000.0)::int, 1) - 1) as b
  ), passages as materialized (
    select n * 20 + p as position, substr(block, 1 + p * 2400, 2800) as passage
    from blocks, generate_series(0, greatest(ceil((length(block) - 400) / 2400.0)::int, 1) - 1) as p
  ), trimmed as (
    -- Le mot coupé au début d'un passage est entier dans le passage précédent.
    select position, case when position = 0 then passage else regexp_replace(passage, '^\S+\s+', '') end as passage
    from passages
  )
  select new.id, position, passage from trimmed where passage ~ '\S';
  return null;
end;
$$;
revoke all on function public.refresh_resource_passages() from public, anon, authenticated;

create trigger refresh_passages_after_content
  after insert or update of content on public.resources
  for each row when (new.content is not null) execute function public.refresh_resource_passages();

-- Découpe les documents déjà prêts.
update public.resources set content = content where content is not null;

-- 3. Historique : une recherche et la liste de ses résultats au moment où elle a été faite.
create table public.searches (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null default public.current_space_id() references public.spaces(id) on delete cascade,
  query text not null check (char_length(query) between 1 and 200),
  created_at timestamptz not null default now()
);
create index searches_space_created_idx on public.searches (space_id, created_at desc);

create table public.search_results (
  search_id uuid not null references public.searches(id) on delete cascade,
  position integer not null,
  resource_id uuid references public.resources(id) on delete set null,
  resource_name text not null,
  excerpt text,
  primary key (search_id, position)
);
create index search_results_resource_idx on public.search_results (resource_id);

revoke all on public.searches, public.search_results from anon, authenticated;
grant select, insert (query) on public.searches to authenticated;
grant select, insert on public.search_results to authenticated;
grant all on public.searches, public.search_results to service_role;

alter table public.searches enable row level security;
create policy "owners can read their searches" on public.searches
  for select to authenticated using (space_id = (select public.current_space_id()));
create policy "owners can add searches" on public.searches
  for insert to authenticated with check (space_id = (select public.current_space_id()));

alter table public.search_results enable row level security;
create policy "owners can read their search results" on public.search_results
  for select to authenticated using (search_id in (select s.id from public.searches s));
create policy "owners can add their search results" on public.search_results
  for insert to authenticated with check (
    search_id in (select s.id from public.searches s)
    and resource_id in (select r.id from public.resources r)
  );

-- Retirer un document efface aussi ses extraits de l'historique ; seul son nom y reste.
create function public.clear_removed_resource_excerpts() returns trigger
  language plpgsql security definer set search_path = ''
as $$
begin
  update public.search_results set excerpt = null where resource_id = old.id;
  return old;
end;
$$;
revoke all on function public.clear_removed_resource_excerpts() from public, anon, authenticated;

create trigger clear_excerpts_before_removal
  before delete on public.resources
  for each row execute function public.clear_removed_resource_excerpts();

-- 4. Cherche dans les documents prêts, enregistre la recherche et renvoie son identifiant.
--    Exécutée avec les droits de la personne connectée : les règles ci-dessus s'appliquent.
create function public.search_resources(search_query text) returns uuid
  language plpgsql set search_path = ''
as $$
declare
  v_query text := btrim(regexp_replace(search_query, '\s+', ' ', 'g'));
  v_terms tsquery[];
  v_any tsquery;
  v_search_id uuid;
begin
  insert into public.searches (query) values (v_query) returning id into v_search_id;

  -- Un terme par mot utile ; « de », « la », etc. sont ignorés.
  select array_agg(term::tsquery), string_agg(term, ' | ')::tsquery into v_terms, v_any
  from (
    select '''' || replace(replace(lexeme, '\', '\\'), '''', '''''') || '''' as term
    from unnest(tsvector_to_array(to_tsvector('public.french_unaccent', v_query))) as lexeme
  ) as terms;
  if v_terms is null then return v_search_id; end if;

  -- Un document correspond si chaque mot est dans son nom ou dans l'un de ses passages.
  insert into public.search_results (search_id, position, resource_id, resource_name, excerpt)
  select v_search_id, row_number() over (order by found.in_name desc, found.rank desc, found.created_at desc, found.id),
    found.id, found.name,
    -- Les caractères 2 et 3 entourent les mots trouvés ; l'application les met en évidence.
    ts_headline('public.french_unaccent',
      regexp_replace(translate(found.passage, chr(2) || chr(3), ''), '\s+', ' ', 'g'), v_any,
      'MinWords=20, MaxWords=45, StartSel="' || chr(2) || '", StopSel="' || chr(3) || '"')
  from (
    select r.id, r.name, r.created_at, n.name_search @@ v_any as in_name,
      coalesce(best.rank, 0) as rank,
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
    where r.status = 'ready' and not exists (
      select 1 from unnest(v_terms) as term
      where not n.name_search @@ term and not exists (
        select 1 from public.resource_passages p where p.resource_id = r.id and p.search @@ term
      )
    )
    order by in_name desc, rank desc, r.created_at desc, r.id
    limit 20
  ) as found;

  return v_search_id;
end;
$$;
revoke all on function public.search_resources(text) from public, anon;
grant execute on function public.search_resources(text) to authenticated;

commit;
