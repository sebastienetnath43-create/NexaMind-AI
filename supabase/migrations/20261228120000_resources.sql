-- Ressources partagées : à exécuter une seule fois dans l'éditeur SQL de Supabase.
-- Tout est dans une transaction : en cas d'erreur, rien n'est appliqué.
begin;

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 255),
  storage_path text not null unique,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  status text not null default 'processing' check (status in ('processing', 'ready', 'failed')),
  content text,
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint resources_extension_allowed check (lower(name) ~ '\.(txt|md|pdf)$')
);

-- Droits par colonne : un compte connecté fournit le fichier et peut le renommer.
-- L'auteur, l'état, le contenu et la date ne sont pas modifiables depuis le navigateur.
revoke all on public.resources from anon, authenticated;
grant select, delete on public.resources to authenticated;
grant insert (name, storage_path, mime_type, size_bytes) on public.resources to authenticated;
grant update (name) on public.resources to authenticated;
grant all on public.resources to service_role;

alter table public.resources enable row level security;
create policy "authenticated users can read shared resources" on public.resources
  for select to authenticated using (true);
create policy "authenticated users can add shared resources" on public.resources
  for insert to authenticated with check (created_by = (select auth.uid()));
create policy "authenticated users can update shared resources" on public.resources
  for update to authenticated using (true) with check (true);
create policy "authenticated users can delete shared resources" on public.resources
  for delete to authenticated using (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resources', 'resources', false, 10485760, array['text/plain', 'text/markdown', 'application/pdf', 'application/octet-stream'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Pas de règle de modification : un fichier déposé ne peut pas être remplacé.
create policy "authenticated users can read shared resource files" on storage.objects
  for select to authenticated using (bucket_id = 'resources');
create policy "authenticated users can upload shared resource files" on storage.objects
  for insert to authenticated with check (bucket_id = 'resources');
create policy "authenticated users can delete shared resource files" on storage.objects
  for delete to authenticated using (bucket_id = 'resources');

commit;
