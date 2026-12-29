import { afterAll, beforeAll, expect, test } from "vitest";
import { ALICE, BOB, CAROL, createTestDatabase, type TestDatabase } from "./supabase-database";

let db: TestDatabase["db"];
let as: TestDatabase["as"];
let add: TestDatabase["add"];
let spaceOf: TestDatabase["spaceOf"];

beforeAll(async () => {
  const database = await createTestDatabase();
  ({ db, as, add, spaceOf } = database);
  for (const file of ["20261228120000_resources.sql", "20261229120000_private_spaces.sql", "20261229150000_search_history.sql", "20261229180000_semantic_search.sql", "20261229210000_daily_limits.sql"]) {
    await database.migrate(file);
  }
  // Un document ajouté avant l'arrivée des dossiers.
  await add(ALICE, "ancien.txt", "ancien.txt");
  await database.migrate("20261229230000_folders.sql");
}, 60_000);

afterAll(() => db?.close());

async function createFolder(uid: string, name: string) {
  return (await as("authenticated", uid, `insert into public.folders (name) values ('${name}') returning id`)).rows[0].id as string;
}

const folderOf = async (file: string) =>
  (await db.query<{ folder_id: string | null }>(`select folder_id from public.resources where storage_path like '%/${file}'`)).rows;

test("toutes les tables publiques ont la sécurité par ligne", async () => {
  expect((await db.query("select relname from pg_class where relkind = 'r' and not relrowsecurity and relnamespace = 'public'::regnamespace")).rows).toEqual([]);
});

test("un document existant reste sans dossier", async () => {
  expect(await folderOf("ancien.txt")).toEqual([{ folder_id: null }]);
});

test("le propriétaire crée, renomme et supprime un dossier", async () => {
  const id = await createFolder(ALICE, "Cycle");
  expect((await as("authenticated", ALICE, `select space_id from public.folders where id = '${id}'`)).rows).toEqual([{ space_id: await spaceOf(ALICE) }]);
  expect((await as("authenticated", ALICE, `update public.folders set name = 'Cycle 2' where id = '${id}'`)).affectedRows).toBe(1);
  expect((await as("authenticated", ALICE, `delete from public.folders where id = '${id}'`)).affectedRows).toBe(1);
});

test("un autre compte ne voit et ne touche aucun dossier", async () => {
  await createFolder(ALICE, "Privé");
  expect((await as("authenticated", BOB, "select * from public.folders")).rows).toHaveLength(0);
  expect((await as("authenticated", BOB, "update public.folders set name = 'vol'")).affectedRows).toBe(0);
  expect((await as("authenticated", BOB, "delete from public.folders")).affectedRows).toBe(0);
});

test("un compte ne choisit pas l'espace d'un dossier", async () => {
  await expect(as("authenticated", BOB, `insert into public.folders (name, space_id) values ('x', '${await spaceOf(ALICE)}')`)).rejects.toThrow(/permission denied/);
  await expect(as("authenticated", ALICE, `update public.folders set space_id = '${await spaceOf(BOB)}'`)).rejects.toThrow(/permission denied/);
});

test("une personne sans session n'a aucun accès aux dossiers", async () => {
  await expect(as("anon", "", "select * from public.folders")).rejects.toThrow(/permission denied/);
  await expect(as("anon", "", "insert into public.folders (name) values ('x')")).rejects.toThrow(/permission denied/);
});

test("un document est rangé à l'ajout, déplacé, puis sorti du dossier", async () => {
  const [first, second] = [await createFolder(ALICE, "Un"), await createFolder(ALICE, "Deux")];
  const path = `${await spaceOf(ALICE)}/range.txt`;
  await as("authenticated", ALICE, `insert into public.resources (name, storage_path, mime_type, size_bytes, folder_id) values ('range.txt', '${path}', 'text/plain', 1, '${first}')`);
  expect(await folderOf("range.txt")).toEqual([{ folder_id: first }]);
  for (const value of [second, null]) {
    await as("authenticated", ALICE, `update public.resources set folder_id = ${value ? `'${value}'` : "null"} where storage_path = '${path}'`);
    expect(await folderOf("range.txt")).toEqual([{ folder_id: value }]);
  }
});

test("un document ne peut pas aller dans le dossier d'un autre compte", async () => {
  const folder = await createFolder(ALICE, "Cible");
  await add(BOB, "bob.txt");
  await expect(as("authenticated", BOB, `update public.resources set folder_id = '${folder}'`)).rejects.toThrow(/resources_folder_fkey/);
  await expect(as("authenticated", BOB,
    `insert into public.resources (name, storage_path, mime_type, size_bytes, folder_id) values ('b.txt', '${await spaceOf(BOB)}/b.txt', 'text/plain', 1, '${folder}')`)).rejects.toThrow(/resources_folder_fkey/);
});

test("supprimer un dossier garde ses documents, sans dossier", async () => {
  const folder = await createFolder(ALICE, "Temporaire");
  await add(ALICE, "garde.txt");
  await as("authenticated", ALICE, `update public.resources set folder_id = '${folder}' where storage_path like '%/garde.txt'`);
  await as("authenticated", ALICE, `delete from public.folders where id = '${folder}'`);
  expect(await folderOf("garde.txt")).toEqual([{ folder_id: null }]);
});

test("un nom est unique dans un espace, mais deux comptes peuvent avoir le même", async () => {
  await createFolder(ALICE, "Projets");
  await expect(createFolder(ALICE, "projets")).rejects.toThrow(/folders_space_name_idx/);
  await createFolder(BOB, "Projets");
});

test.each(["", "  ", " bord", "x".repeat(81)])("la base refuse le nom %j", async (name) => {
  await expect(createFolder(ALICE, name)).rejects.toThrow(/folders_name_check/);
});

test("supprimer un compte efface ses dossiers et ses documents rangés", async () => {
  await db.exec(`insert into auth.users values ('${CAROL}')`);
  const folder = await createFolder(CAROL, "Carol");
  await add(CAROL, "carol.txt");
  await as("authenticated", CAROL, `update public.resources set folder_id = '${folder}'`);
  await db.exec(`delete from auth.users where id = '${CAROL}'`);
  expect((await db.query(`select id from public.folders where id = '${folder}'`)).rows).toEqual([]);
  expect(await folderOf("carol.txt")).toEqual([]);
});
