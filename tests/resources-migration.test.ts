import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, test } from "vitest";

const ALICE = "00000000-0000-0000-0000-00000000000a";
const BOB = "00000000-0000-0000-0000-00000000000b";
const migration = readFileSync(new URL("../supabase/migrations/20261228120000_resources.sql", import.meta.url), "utf8");

let db: PGlite;

// Reproduit le minimum de Supabase : rôles, auth.uid(), Storage et droits par défaut larges.
beforeAll(async () => {
  db = await PGlite.create();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create schema storage;
    create table auth.users (id uuid primary key);
    insert into auth.users values ('${ALICE}'), ('${BOB}');
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
    alter table storage.objects enable row level security;
    grant usage on schema public, auth, storage to anon, authenticated, service_role;
    grant all on storage.objects to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  `);
  await db.exec(migration);
}, 60_000);

afterAll(() => db?.close());

async function as(role: string, uid: string, sql: string) {
  await db.exec(`set test.uid = '${uid}'; set role ${role};`);
  try {
    return await db.query<Record<string, unknown>>(sql);
  } finally {
    await db.exec("reset role;");
  }
}

const add = (uid: string, path: string, name = "note.txt") => as("authenticated", uid,
  `insert into public.resources (name, storage_path, mime_type, size_bytes) values ('${name}', '${path}', 'text/plain', 12) returning *`);

test("l'ajout fixe l'auteur et l'état côté base", async () => {
  const { rows } = await add(ALICE, "ajout.txt");
  expect(rows[0]).toMatchObject({ created_by: ALICE, status: "processing", content: null });
});

test("un autre compte peut lire, renommer et retirer la ressource commune", async () => {
  await add(ALICE, "commun.txt");
  const read = await as("authenticated", BOB, "select id from public.resources where storage_path = 'commun.txt'");
  expect(read.rows).toHaveLength(1);
  const renamed = await as("authenticated", BOB, "update public.resources set name = 'nouveau.txt' where storage_path = 'commun.txt'");
  expect(renamed.affectedRows).toBe(1);
  const removed = await as("authenticated", BOB, "delete from public.resources where storage_path = 'commun.txt'");
  expect(removed.affectedRows).toBe(1);
});

test.each([
  "status = 'ready'", "content = 'faux'", `created_by = '${BOB}'`, "created_at = now()", "storage_path = 'autre.txt'",
])("un compte connecté ne peut pas modifier %s", async (assignment) => {
  await expect(as("authenticated", ALICE, `update public.resources set ${assignment}`)).rejects.toThrow(/permission denied/);
});

test("un compte connecté ne peut pas usurper l'auteur à l'ajout", async () => {
  await expect(as("authenticated", ALICE,
    `insert into public.resources (name, storage_path, mime_type, size_bytes, created_by) values ('a.txt', 'a.txt', 'text/plain', 1, '${BOB}')`,
  )).rejects.toThrow(/permission denied/);
});

test("une personne sans session n'a aucun accès", async () => {
  await expect(as("anon", "", "select * from public.resources")).rejects.toThrow(/permission denied/);
  await expect(as("anon", "", "insert into storage.objects (bucket_id, name) values ('resources', 'x')")).rejects.toThrow(/row-level security/);
});

test("un nom sans extension acceptée est refusé", async () => {
  await expect(add(ALICE, "image.png", "image.png")).rejects.toThrow(/resources_extension_allowed/);
});

test("les fichiers sont partagés mais pas remplaçables", async () => {
  await as("authenticated", ALICE, "insert into storage.objects (bucket_id, name) values ('resources', 'f.txt')");
  expect((await as("authenticated", BOB, "select * from storage.objects")).rows).toHaveLength(1);
  expect((await as("authenticated", BOB, "update storage.objects set name = 'g.txt'")).affectedRows).toBe(0);
  expect((await as("authenticated", BOB, "delete from storage.objects")).affectedRows).toBe(1);
});

test("le serveur peut enregistrer le résultat de la préparation", async () => {
  await add(ALICE, "serveur.txt");
  const { affectedRows } = await as("service_role", "", "update public.resources set status = 'ready', content = 'Texte' where storage_path = 'serveur.txt'");
  expect(affectedRows).toBe(1);
});
