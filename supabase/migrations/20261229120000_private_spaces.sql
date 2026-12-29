-- Un espace privé par compte : à exécuter une seule fois dans l'éditeur SQL de Supabase,
-- après 20261228120000_resources.sql. En cas d'erreur, rien n'est appliqué.
begin;

-- 1. Les espaces : un par compte, lisible par son propriétaire uniquement.
create table public.spaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

revoke all on public.spaces from anon, authenticated;
grant select on public.spaces to authenticated;
grant all on public.spaces to service_role;

alter table public.spaces enable row level security;
create policy "owners can read their space" on public.spaces
  for select to authenticated using (owner_id = (select auth.uid()));

-- 2. Création automatique à l'inscription, puis pour les comptes déjà inscrits.
create function public.create_space_for_new_user() returns trigger
  language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.spaces (owner_id) values (new.id) on conflict (owner_id) do nothing;
  return new;
end;
$$;
revoke all on function public.create_space_for_new_user() from public, anon, authenticated;

create trigger create_space_after_signup
  after insert on auth.users
  for each row execute function public.create_space_for_new_user();

insert into public.spaces (owner_id) select id from auth.users on conflict (owner_id) do nothing;

-- Espace du compte connecté ; la règle de lecture ci-dessus s'applique ici aussi.
create function public.current_space_id() returns uuid
  language sql stable set search_path = ''
as $$ select id from public.spaces where owner_id = (select auth.uid()) $$;
revoke all on function public.current_space_id() from public, anon;
grant execute on function public.current_space_id() to authenticated, service_role;

-- 3. Chaque ressource appartient à un espace. Les documents existants rejoignent
--    l'espace du compte qui les a ajoutés.
alter table public.resources add column space_id uuid references public.spaces(id) on delete cascade;
update public.resources r set space_id = s.id from public.spaces s where s.owner_id = r.created_by;
alter table public.resources alter column space_id set not null;
alter table public.resources alter column space_id set default public.current_space_id();
create index resources_space_created_idx on public.resources (space_id, created_at desc);

-- Supprimer un compte supprime son espace et ses ressources.
alter table public.resources drop constraint resources_created_by_fkey;
alter table public.resources add constraint resources_created_by_fkey
  foreign key (created_by) references auth.users(id) on delete cascade;

drop policy "authenticated users can read shared resources" on public.resources;
drop policy "authenticated users can add shared resources" on public.resources;
drop policy "authenticated users can update shared resources" on public.resources;
drop policy "authenticated users can delete shared resources" on public.resources;

create policy "owners can read their resources" on public.resources
  for select to authenticated using (space_id = (select public.current_space_id()));
-- Le chemin doit être dans le dossier de l'espace, pour ne pas viser le fichier d'un autre compte.
create policy "owners can add resources to their space" on public.resources
  for insert to authenticated with check (
    space_id = (select public.current_space_id())
    and created_by = (select auth.uid())
    and storage_path like (select public.current_space_id())::text || '/%'
  );
create policy "owners can update their resources" on public.resources
  for update to authenticated
  using (space_id = (select public.current_space_id()))
  with check (space_id = (select public.current_space_id()));
create policy "owners can delete their resources" on public.resources
  for delete to authenticated using (space_id = (select public.current_space_id()));

-- 4. Fichiers : dossier de l'espace, ou ancien fichier rattaché à une ressource de l'espace.
drop policy "authenticated users can read shared resource files" on storage.objects;
drop policy "authenticated users can upload shared resource files" on storage.objects;
drop policy "authenticated users can delete shared resource files" on storage.objects;

create policy "owners can read their resource files" on storage.objects
  for select to authenticated using (
    bucket_id = 'resources' and (
      (storage.foldername(objects.name))[1] = (select public.current_space_id())::text
      or objects.name in (select r.storage_path from public.resources r)
    )
  );
create policy "owners can upload files to their space" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'resources'
    and (storage.foldername(objects.name))[1] = (select public.current_space_id())::text
  );
create policy "owners can delete their resource files" on storage.objects
  for delete to authenticated using (
    bucket_id = 'resources' and (
      (storage.foldername(objects.name))[1] = (select public.current_space_id())::text
      or objects.name in (select r.storage_path from public.resources r)
    )
  );

commit;
