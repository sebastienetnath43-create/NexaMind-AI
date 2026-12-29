import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import { unaccent } from "@electric-sql/pglite/contrib/unaccent";

export const ALICE = "00000000-0000-0000-0000-00000000000a";
export const BOB = "00000000-0000-0000-0000-00000000000b";
export const CAROL = "00000000-0000-0000-0000-00000000000c";

export type TestDatabase = Awaited<ReturnType<typeof createTestDatabase>>;

/** Reproduit le minimum de Supabase : rôles, auth.uid(), Storage et droits par défaut larges. */
export async function createTestDatabase() {
  const db = await PGlite.create({ extensions: { unaccent, vector } });
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create schema storage; create schema extensions;
    create table auth.users (id uuid primary key);
    insert into auth.users values ('${ALICE}'), ('${BOB}');
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
    create function storage.foldername(name text) returns text[] language sql immutable
      as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
    alter table storage.objects enable row level security;
    grant usage on schema public, auth, storage, extensions to anon, authenticated, service_role;
    grant all on storage.objects to anon, authenticated;
    grant execute on all functions in schema storage, auth to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  `);

  async function as(role: string, uid: string, sql: string) {
    await db.exec(`set test.uid = '${uid}'; set role ${role};`);
    try {
      return await db.query<Record<string, unknown>>(sql);
    } finally {
      await db.exec("reset role;");
    }
  }

  async function spaceOf(uid: string) {
    return (await as("authenticated", uid, "select id from public.spaces")).rows[0].id as string;
  }

  async function add(uid: string, file: string, name = "note.txt") {
    const path = `${await spaceOf(uid)}/${file}`;
    await as("authenticated", uid, `insert into storage.objects (bucket_id, name) values ('resources', '${path}')`);
    return as("authenticated", uid,
      `insert into public.resources (name, storage_path, mime_type, size_bytes) values ('${name}', '${path}', 'text/plain', 12) returning *`);
  }

  const migrate = (file: string) =>
    db.exec(readFileSync(new URL(`../supabase/migrations/${file}`, import.meta.url), "utf8"));

  return { db, as, spaceOf, add, migrate };
}
