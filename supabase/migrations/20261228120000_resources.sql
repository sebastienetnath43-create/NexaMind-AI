create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 255),
  storage_path text not null unique,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  status text not null default 'processing' check (status in ('processing', 'ready', 'failed')),
  content text,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint resources_extension_allowed check (lower(name) ~ '\.(txt|md|pdf)$')
);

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
on conflict (id) do update set public = false, file_size_limit = 10485760;

create policy "authenticated users can read shared resource files" on storage.objects
  for select to authenticated using (bucket_id = 'resources');
create policy "authenticated users can upload shared resource files" on storage.objects
  for insert to authenticated with check (bucket_id = 'resources');
create policy "authenticated users can update shared resource files" on storage.objects
  for update to authenticated using (bucket_id = 'resources') with check (bucket_id = 'resources');
create policy "authenticated users can delete shared resource files" on storage.objects
  for delete to authenticated using (bucket_id = 'resources');
