-- Documents nommés dans une question : à exécuter une seule fois dans l'éditeur SQL de Supabase,
-- après 20261231150000_index_expected_file.sql. En cas d'erreur, rien n'est appliqué.
begin;

-- Remplace la fonction de 20261231090000_conversations.sql. Seule nouveauté : le nom d'un document compte
-- s'il contient au moins deux mots utiles. Un fichier « Notes.txt » était retrouvé par toute question
-- contenant « notes », même sous le seuil de pertinence. Les droits sont conservés.
create or replace function public.find_question_passages(
  question text,
  query_embedding extensions.vector,
  min_similarity double precision
) returns table (resource_id uuid, resource_name text, content text)
  language sql stable set search_path = ''
as $$
  with named as materialized (
    select r.id, r.name,
      -- Deux mots utiles et leur « et » font trois éléments.
      numnode(n.words) >= 3 and to_tsvector('public.french_unaccent', translate(question, '_.-', '   ')) @@ n.words as is_named
    from public.resources r
    cross join lateral (
      select plainto_tsquery('public.french_unaccent', translate(regexp_replace(r.name, '\.[^.]*$', ''), '_.-', '   ')) as words
    ) as n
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
