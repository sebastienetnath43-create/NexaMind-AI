-- Assistant : réponses avec leurs sources. À exécuter une seule fois dans l'éditeur SQL de Supabase,
-- après 20261230090000_search_compound_words.sql. En cas d'erreur, rien n'est appliqué.
begin;

-- 1. Plafond journalier par compte. Une question compte pour une seule utilisation, même si elle
--    demande deux appels à Gemini. Pour le changer, dans l'éditeur SQL :
--    update public.usage_limits set per_day = 100 where kind = 'question';
insert into public.usage_limits (kind, per_day) values ('question', 50);

-- 2. Conversations, messages et sources, privés à leur propriétaire.
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null default public.current_space_id() references public.spaces(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 500),
  created_at timestamptz not null default now()
);
create index conversations_space_created_idx on public.conversations (space_id, created_at desc);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  position integer not null check (position >= 0),
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 20000),
  created_at timestamptz not null default now(),
  unique (conversation_id, position)
);

-- Le nom et l'extrait sont des copies : ils restent lisibles si le document est retiré.
-- Une réponse de l'assistant sans aucune source signale une information absente.
create table public.message_sources (
  message_id uuid not null references public.messages(id) on delete cascade,
  position integer not null,
  resource_id uuid references public.resources(id) on delete set null,
  resource_name text not null,
  excerpt text not null,
  primary key (message_id, position)
);
create index message_sources_resource_idx on public.message_sources (resource_id);

revoke all on public.conversations, public.messages, public.message_sources from anon, authenticated;
grant select, insert (id, title) on public.conversations to authenticated;
grant select, insert (conversation_id, position, role, content) on public.messages to authenticated;
grant select, insert on public.message_sources to authenticated;
grant all on public.conversations, public.messages, public.message_sources to service_role;

alter table public.conversations enable row level security;
create policy "owners can read their conversations" on public.conversations
  for select to authenticated using (space_id = (select public.current_space_id()));
create policy "owners can add conversations" on public.conversations
  for insert to authenticated with check (space_id = (select public.current_space_id()));

alter table public.messages enable row level security;
create policy "owners can read their messages" on public.messages
  for select to authenticated using (conversation_id in (select c.id from public.conversations c));
create policy "owners can add messages to their conversations" on public.messages
  for insert to authenticated with check (conversation_id in (select c.id from public.conversations c));

alter table public.message_sources enable row level security;
create policy "owners can read their sources" on public.message_sources
  for select to authenticated using (message_id in (select m.id from public.messages m));
create policy "owners can add sources to their messages" on public.message_sources
  for insert to authenticated with check (
    message_id in (select m.id from public.messages m)
    and (resource_id is null or resource_id in (select r.id from public.resources r))
  );

-- 3. Les 5 passages les plus utiles à une question : proches par le sens, ou contenant tous ses mots.
--    Exécutée avec les droits de la personne connectée : elle ne lit que ses propres documents.
create function public.find_question_passages(
  question text,
  query_embedding extensions.vector,
  min_similarity double precision
) returns table (resource_id uuid, resource_name text, content text)
  language sql stable set search_path = ''
as $$
  with candidates as materialized (
    select p.resource_id, p.position, r.name, p.content,
      1 - (p.embedding operator(extensions.<=>) query_embedding) as similarity,
      ts_rank(p.search, q.words) as word_rank,
      p.search @@ q.words as has_words
    from public.resource_passages p
    join public.resources r on r.id = p.resource_id and r.status = 'ready'
    -- Les mots interrogatifs sont retirés : aucun document ne les contient tous.
    cross join (select plainto_tsquery('public.french_unaccent', regexp_replace(lower(question),
      '(^|[^[:alnum:]])(quel|quels|quelle|quelles|combien|comment|pourquoi|quand|où|qui|quoi|est-ce)(?![[:alnum:]])', '\1 ', 'g')) as words) as q
  ), ranked as (
    select c.*,
      case when c.similarity >= min_similarity
        then 1.0 / (60 + row_number() over (order by c.similarity desc nulls last, c.resource_id, c.position)) end as meaning_score,
      case when c.has_words
        then 1.0 / (60 + row_number() over (order by c.has_words desc, c.word_rank desc, c.resource_id, c.position)) end as word_score
    from candidates c
  )
  select k.resource_id, k.name, k.content
  from ranked k
  where k.meaning_score is not null or k.word_score is not null
  order by coalesce(k.meaning_score, 0) + coalesce(k.word_score, 0) desc, k.similarity desc nulls last, k.resource_id, k.position
  limit 5
$$;
revoke all on function public.find_question_passages(text, extensions.vector, double precision) from public, anon;
grant execute on function public.find_question_passages(text, extensions.vector, double precision) to authenticated;

-- 4. Enregistre en une seule opération la question, la réponse et ses sources. L'application choisit
--    l'identifiant : renvoyer le même après une coupure ne crée pas de second échange.
create function public.save_answer(conversation uuid, question text, answer text, sources jsonb) returns uuid
  language plpgsql set search_path = ''
as $$
declare
  v_answer_id uuid;
begin
  insert into public.conversations (id, title) values (conversation, question) on conflict (id) do nothing;
  if not found then
    -- Déjà enregistrée par ce compte ; sinon l'identifiant appartient à un autre compte.
    if exists (select 1 from public.conversations c where c.id = conversation) then return conversation; end if;
    raise exception 'Identifiant de conversation refusé.' using errcode = '42501';
  end if;

  insert into public.messages (conversation_id, position, role, content) values (conversation, 0, 'user', question);
  insert into public.messages (conversation_id, position, role, content) values (conversation, 1, 'assistant', answer)
  returning id into v_answer_id;

  -- Un document retiré pendant la réponse garde son nom et son extrait, sans lien.
  insert into public.message_sources (message_id, position, resource_id, resource_name, excerpt)
  select v_answer_id, item.place, r.id, item.source ->> 'resource_name', item.source ->> 'excerpt'
  from jsonb_array_elements(sources) with ordinality as item (source, place)
  left join public.resources r on r.id = (item.source ->> 'resource_id')::uuid;

  return conversation;
end;
$$;
revoke all on function public.save_answer(uuid, text, text, jsonb) from public, anon;
grant execute on function public.save_answer(uuid, text, text, jsonb) to authenticated;

commit;
