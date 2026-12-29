-- Suite des conversations et résumé : à exécuter une seule fois dans l'éditeur SQL de Supabase,
-- après 20261230120000_assistant.sql. En cas d'erreur, rien n'est appliqué.
begin;

-- 1. Plafond journalier des résumés, par compte. Pour le changer, dans l'éditeur SQL :
--    update public.usage_limits set per_day = 40 where kind = 'summary';
insert into public.usage_limits (kind, per_day) values ('summary', 20);

-- 2. Date du dernier échange, pour classer les conversations dans l'historique.
alter table public.conversations add column updated_at timestamptz not null default now();
update public.conversations set updated_at = created_at;
drop index public.conversations_space_created_idx;
create index conversations_space_updated_idx on public.conversations (space_id, updated_at desc);

-- Seule cette date est modifiable, et seulement par le propriétaire.
grant update (updated_at) on public.conversations to authenticated;
create policy "owners can update their conversations" on public.conversations
  for update to authenticated
  using (space_id = (select public.current_space_id()))
  with check (space_id = (select public.current_space_id()));

-- L'application choisit l'identifiant d'une question, pour reconnaître celle qu'elle renvoie.
grant insert (id) on public.messages to authenticated;

-- 3. Enregistre en une seule opération une question, sa réponse et ses sources, dans une conversation
--    nouvelle ou existante. Renvoyer la même question après une coupure ne crée pas de second échange.
--    Remplace save_answer, qui ne savait enregistrer que le premier échange.
drop function public.save_answer(uuid, text, text, jsonb);
create function public.save_exchange(conversation uuid, exchange uuid, question text, answer text, sources jsonb) returns uuid
  language plpgsql set search_path = ''
as $$
declare
  v_answer_id uuid;
  v_position integer;
begin
  insert into public.conversations (id, title) values (conversation, question) on conflict (id) do nothing;
  -- Réserve la conversation : deux onglets qui la poursuivent en même temps passent l'un après l'autre.
  -- Celle d'un autre compte reste invisible ici.
  update public.conversations c set updated_at = now() where c.id = conversation;
  if not found then raise exception 'Identifiant de conversation refusé.' using errcode = '42501'; end if;

  if exists (select 1 from public.messages m where m.id = exchange and m.conversation_id = conversation) then
    return conversation;
  end if;
  select coalesce(max(m.position) + 1, 0) into v_position from public.messages m where m.conversation_id = conversation;

  insert into public.messages (id, conversation_id, position, role, content) values (exchange, conversation, v_position, 'user', question);
  insert into public.messages (conversation_id, position, role, content) values (conversation, v_position + 1, 'assistant', answer)
  returning id into v_answer_id;

  -- Un document retiré pendant la réponse garde son nom et son extrait, sans lien.
  insert into public.message_sources (message_id, position, resource_id, resource_name, excerpt)
  select v_answer_id, item.place, r.id, item.source ->> 'resource_name', item.source ->> 'excerpt'
  from jsonb_array_elements(sources) with ordinality as item (source, place)
  left join public.resources r on r.id = (item.source ->> 'resource_id')::uuid;

  return conversation;
end;
$$;
revoke all on function public.save_exchange(uuid, uuid, text, text, jsonb) from public, anon;
grant execute on function public.save_exchange(uuid, uuid, text, text, jsonb) to authenticated;

-- 4. Les 5 passages les plus utiles à une question. Seule nouveauté : une question qui contient le nom
--    complet d'un document, sans son extension, retrouve aussi ses passages. Les droits sont conservés.
create or replace function public.find_question_passages(
  question text,
  query_embedding extensions.vector,
  min_similarity double precision
) returns table (resource_id uuid, resource_name text, content text)
  language sql stable set search_path = ''
as $$
  with named as materialized (
    select r.id, r.name,
      to_tsvector('public.french_unaccent', translate(question, '_.-', '   '))
        @@ plainto_tsquery('public.french_unaccent', translate(regexp_replace(r.name, '\.[^.]*$', ''), '_.-', '   ')) as is_named
    from public.resources r
    where r.status = 'ready'
  ), candidates as materialized (
    select p.resource_id, p.position, r.name, p.content,
      1 - (p.embedding operator(extensions.<=>) query_embedding) as similarity,
      ts_rank(p.search, q.words) as word_rank,
      p.search @@ q.words or r.is_named as has_words
    from public.resource_passages p
    join named r on r.id = p.resource_id
    -- Les mots interrogatifs sont retirés : aucun document ne les contient tous.
    cross join (select plainto_tsquery('public.french_unaccent', regexp_replace(lower(question),
      '(^|[^[:alnum:]])(quel|quels|quelle|quelles|combien|comment|pourquoi|quand|où|qui|quoi|est-ce)(?![[:alnum:]])', '\1 ', 'g')) as words) as q
  ), ranked as (
    select c.*,
      case when c.similarity >= min_similarity
        then 1.0 / (60 + row_number() over (order by c.similarity desc nulls last, c.resource_id, c.position)) end as meaning_score,
      case when c.has_words
        then 1.0 / (60 + row_number() over (order by c.has_words desc, c.word_rank desc, c.similarity desc nulls last, c.resource_id, c.position)) end as word_score
    from candidates c
  )
  select k.resource_id, k.name, k.content
  from ranked k
  where k.meaning_score is not null or k.word_score is not null
  order by coalesce(k.meaning_score, 0) + coalesce(k.word_score, 0) desc, k.similarity desc nulls last, k.resource_id, k.position
  limit 5
$$;

commit;
