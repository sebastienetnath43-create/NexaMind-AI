import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, test } from "vitest";

const ALICE = "00000000-0000-0000-0000-00000000000a";
const BOB = "00000000-0000-0000-0000-00000000000b";
const CAROL = "00000000-0000-0000-0000-00000000000c";
const readMigration = (file: string) => readFileSync(new URL(`../supabase/migrations/${file}`, import.meta.url), "utf8");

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
    create function storage.foldername(name text) returns text[] language sql immutable
      as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
    alter table storage.objects enable row level security;
    grant usage on schema public, auth, storage to anon, authenticated, service_role;
    grant all on storage.objects to anon, authenticated;
    grant execute on all functions in schema storage, auth to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  `);
  await db.exec(readMigration("20261228120000_resources.sql"));
  // Un document ajouté avant le passage aux espaces privés.
  await as("authenticated", ALICE, "insert into storage.objects (bucket_id, name) values ('resources', 'ancien.txt')");
  await as("authenticated", ALICE, "insert into public.resources (name, storage_path, mime_type, size_bytes) values ('ancien.txt', 'ancien.txt', 'text/plain', 12)");
  await db.exec(readMigration("20261229120000_private_spaces.sql"));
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

async function spaceOf(uid: string) {
  return (await as("authenticated", uid, "select id from public.spaces")).rows[0].id as string;
}

async function add(uid: string, file: string, name = "note.txt") {
  const path = `${await spaceOf(uid)}/${file}`;
  await as("authenticated", uid, `insert into storage.objects (bucket_id, name) values ('resources', '${path}')`);
  return as("authenticated", uid,
    `insert into public.resources (name, storage_path, mime_type, size_bytes) values ('${name}', '${path}', 'text/plain', 12) returning *`);
}

test("la sécurité par ligne est active sur les espaces et les ressources", async () => {
  const { rows } = await db.query("select relname from pg_class where relrowsecurity and relnamespace = 'public'::regnamespace order by 1");
  expect(rows).toEqual([{ relname: "resources" }, { relname: "spaces" }]);
});

test("chaque compte ne lit que son propre espace", async () => {
  for (const uid of [ALICE, BOB]) {
    const { rows } = await as("authenticated", uid, "select owner_id from public.spaces");
    expect(rows).toEqual([{ owner_id: uid }]);
  }
});

test("l'inscription crée un espace, et supprimer le compte efface ses données", async () => {
  await db.exec(`insert into auth.users values ('${CAROL}')`);
  await add(CAROL, "carol.txt");
  await db.exec(`delete from auth.users where id = '${CAROL}'`);
  const { rows } = await db.query(`select (select count(*)::int from public.spaces where owner_id = '${CAROL}') as spaces,
    (select count(*)::int from public.resources where created_by = '${CAROL}') as resources`);
  expect(rows).toEqual([{ spaces: 0, resources: 0 }]);
});

test("un compte ne peut ni créer ni modifier un espace", async () => {
  await expect(as("authenticated", ALICE, `insert into public.spaces (owner_id) values ('${ALICE}')`)).rejects.toThrow(/permission denied/);
  await expect(as("authenticated", ALICE, `update public.spaces set owner_id = '${BOB}'`)).rejects.toThrow(/permission denied/);
});

test("l'ajout fixe l'auteur, l'espace et l'état côté base", async () => {
  const { rows } = await add(ALICE, "ajout.txt");
  expect(rows[0]).toMatchObject({ created_by: ALICE, space_id: await spaceOf(ALICE), status: "processing", content: null });
});

test("le propriétaire peut lire, renommer et retirer sa ressource", async () => {
  await add(ALICE, "cycle.txt");
  const where = "where storage_path like '%/cycle.txt'";
  expect((await as("authenticated", ALICE, `select id from public.resources ${where}`)).rows).toHaveLength(1);
  expect((await as("authenticated", ALICE, `update public.resources set name = 'nouveau.txt' ${where}`)).affectedRows).toBe(1);
  expect((await as("authenticated", ALICE, "delete from storage.objects where name like '%/cycle.txt'")).affectedRows).toBe(1);
  expect((await as("authenticated", ALICE, `delete from public.resources ${where}`)).affectedRows).toBe(1);
});

test("un autre compte ne voit et ne touche rien", async () => {
  await add(ALICE, "prive.txt");
  expect((await as("authenticated", BOB, "select * from public.resources")).rows).toHaveLength(0);
  expect((await as("authenticated", BOB, "select * from storage.objects")).rows).toHaveLength(0);
  expect((await as("authenticated", BOB, "update public.resources set name = 'vol.txt'")).affectedRows).toBe(0);
  expect((await as("authenticated", BOB, "delete from public.resources")).affectedRows).toBe(0);
  expect((await as("authenticated", BOB, "delete from storage.objects")).affectedRows).toBe(0);
});

test("un compte ne peut pas viser l'espace ou le fichier d'un autre", async () => {
  const alice = await spaceOf(ALICE);
  await expect(as("authenticated", BOB, `insert into storage.objects (bucket_id, name) values ('resources', '${alice}/x.txt')`)).rejects.toThrow(/row-level security/);
  for (const path of [`${alice}/x.txt`, "x.txt"]) {
    await expect(as("authenticated", BOB,
      `insert into public.resources (name, storage_path, mime_type, size_bytes) values ('x.txt', '${path}', 'text/plain', 1)`)).rejects.toThrow(/row-level security/);
  }
  await expect(as("authenticated", BOB,
    `insert into public.resources (name, storage_path, mime_type, size_bytes, space_id) values ('x.txt', 'x.txt', 'text/plain', 1, '${alice}')`)).rejects.toThrow(/permission denied/);
});

test("un document ajouté avant la migration reste accessible à son auteur seulement", async () => {
  for (const [uid, count] of [[ALICE, 1], [BOB, 0]] as const) {
    expect((await as("authenticated", uid, "select * from public.resources where storage_path = 'ancien.txt'")).rows).toHaveLength(count);
    expect((await as("authenticated", uid, "select * from storage.objects where name = 'ancien.txt'")).rows).toHaveLength(count);
  }
});

test.each([
  "status = 'ready'", "content = 'faux'", `created_by = '${BOB}'`, "created_at = now()", "storage_path = 'autre.txt'", "space_id = gen_random_uuid()",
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
  await expect(as("anon", "", "select * from public.spaces")).rejects.toThrow(/permission denied/);
  await expect(as("anon", "", "insert into storage.objects (bucket_id, name) values ('resources', 'x')")).rejects.toThrow(/row-level security/);
});

test("un nom sans extension acceptée est refusé", async () => {
  await expect(add(ALICE, "image.png", "image.png")).rejects.toThrow(/resources_extension_allowed/);
});

test("un fichier déposé ne peut pas être remplacé", async () => {
  await add(ALICE, "fixe.txt");
  expect((await as("authenticated", ALICE, "update storage.objects set name = 'g.txt'")).affectedRows).toBe(0);
});

test("le serveur peut enregistrer le résultat de la préparation", async () => {
  await add(ALICE, "serveur.txt");
  const { affectedRows } = await as("service_role", "", "update public.resources set status = 'ready', content = 'Texte' where storage_path like '%/serveur.txt'");
  expect(affectedRows).toBe(1);
});
