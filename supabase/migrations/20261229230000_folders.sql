-- Dossiers pour ranger les documents : à exécuter une seule fois dans l'éditeur SQL de Supabase,
-- après 20261229210000_daily_limits.sql. En cas d'erreur, rien n'est appliqué.
begin;

-- 1. Les dossiers appartiennent à un espace. Un nom est unique dans l'espace, sans tenir compte des majuscules.
create table public.folders (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null default public.current_space_id() references public.spaces(id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (id, space_id)
);
create unique index folders_space_name_idx on public.folders (space_id, lower(name));

revoke all on public.folders from anon, authenticated;
grant select, delete on public.folders to authenticated;
grant insert (name), update (name) on public.folders to authenticated;
grant all on public.folders to service_role;

alter table public.folders enable row level security;
create policy "owners can read their folders" on public.folders
  for select to authenticated using (space_id = (select public.current_space_id()));
create policy "owners can add folders to their space" on public.folders
  for insert to authenticated with check (space_id = (select public.current_space_id()));
create policy "owners can rename their folders" on public.folders
  for update to authenticated
  using (space_id = (select public.current_space_id()))
  with check (space_id = (select public.current_space_id()));
create policy "owners can delete their folders" on public.folders
  for delete to authenticated using (space_id = (select public.current_space_id()));

-- 2. Un document est dans un dossier au plus. Le lien porte aussi sur l'espace : un document ne peut
--    pas être rangé dans le dossier d'un autre compte. Supprimer un dossier garde ses documents.
alter table public.resources add column folder_id uuid;
alter table public.resources add constraint resources_folder_fkey
  foreign key (folder_id, space_id) references public.folders (id, space_id) on delete set null (folder_id);
create index resources_folder_idx on public.resources (folder_id, space_id);

grant insert (folder_id), update (folder_id) on public.resources to authenticated;

commit;
