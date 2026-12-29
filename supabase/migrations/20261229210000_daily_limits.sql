-- Plafonds journaliers d'utilisation de Gemini : à exécuter une seule fois dans l'éditeur SQL
-- de Supabase, après 20261229180000_semantic_search.sql. En cas d'erreur, rien n'est appliqué.
begin;

-- 1. Les plafonds, par compte et par jour. Pour en changer un, dans l'éditeur SQL :
--    update public.usage_limits set per_day = 200 where kind = 'search';
create table public.usage_limits (
  kind text primary key,
  per_day integer not null check (per_day >= 0)
);
insert into public.usage_limits (kind, per_day) values
  ('search', 100),   -- recherches par le sens
  ('passage', 500);  -- passages indexés, soit environ 1,2 million de caractères

-- 2. Ce que chaque compte a utilisé, jour par jour (heure de Paris).
create table public.daily_usage (
  space_id uuid not null references public.spaces(id) on delete cascade,
  kind text not null references public.usage_limits(kind) on delete cascade,
  day date not null,
  used integer not null check (used >= 0),
  primary key (space_id, kind, day)
);

-- Aucun accès direct : un compte ne peut ni changer un plafond ni remettre son compteur à zéro.
revoke all on public.usage_limits, public.daily_usage from anon, authenticated;
grant all on public.usage_limits, public.daily_usage to service_role;
alter table public.usage_limits enable row level security;
alter table public.daily_usage enable row level security;

-- 3. Vérifie le plafond et compte l'utilisation en une seule opération, pour que deux demandes
--    simultanées ne puissent pas le dépasser. Renvoie faux, sans rien compter, s'il serait dépassé.
--    L'espace vient de la session : un compte ne peut compter que pour lui-même.
create function public.consume_daily_usage(usage_kind text, amount integer default 1) returns boolean
  language plpgsql security definer set search_path = ''
as $$
declare
  v_space uuid;
  v_limit integer;
begin
  if amount is null or amount < 1 then
    raise exception 'La quantité doit être positive.' using errcode = '22023';
  end if;
  select id into v_space from public.spaces where owner_id = (select auth.uid());
  select per_day into v_limit from public.usage_limits where kind = usage_kind;
  if v_space is null or v_limit is null then
    raise exception 'Compte ou type d''utilisation inconnu.' using errcode = '22023';
  end if;
  if amount > v_limit then return false; end if;

  insert into public.daily_usage as u (space_id, kind, day, used)
  values (v_space, usage_kind, (now() at time zone 'Europe/Paris')::date, amount)
  on conflict (space_id, kind, day) do update set used = u.used + excluded.used
    where u.used + excluded.used <= v_limit;
  return found;
end;
$$;
revoke all on function public.consume_daily_usage(text, integer) from public, anon;
grant execute on function public.consume_daily_usage(text, integer) to authenticated;

commit;
