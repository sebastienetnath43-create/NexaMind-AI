import { afterAll, beforeAll, expect, test } from "vitest";
import { ALICE, BOB, createTestDatabase, type TestDatabase } from "./supabase-database";

let t: TestDatabase;
let id: string;

beforeAll(async () => {
  t = await createTestDatabase();
  for (const file of ["20261228120000_resources", "20261229120000_private_spaces", "20261229150000_search_history", "20261229180000_semantic_search", "20261229210000_daily_limits", "20261229230000_folders"]) {
    await t.migrate(`${file}.sql`);
  }
  id = (await t.add(ALICE, "regles.txt", "regles.txt")).rows[0].id as string;
  await t.as("service_role", "", `update public.resources set status = 'ready', content = 'Le plafond est de trente euros.' where id = '${id}'`);
  await t.migrate("20261229233000_resource_updates.sql");
}, 60_000);

afterAll(() => t?.db.close());

const found = async (uid: string, query: string) => {
  const { rows } = await t.as("authenticated", uid, `select public.search_resources('${query}') as id`);
  return (await t.as("authenticated", uid, `select resource_name, excerpt from public.search_results where search_id = '${rows[0].id}'`)).rows;
};

test("toutes les tables publiques ont la sécurité par ligne", async () => {
  expect((await t.db.query("select relname from pg_class where relkind = 'r' and not relrowsecurity and relnamespace = 'public'::regnamespace")).rows).toEqual([]);
});

test("un document existant n'a pas de date de mise à jour", async () => {
  expect((await t.as("authenticated", ALICE, "select updated_at from public.resources")).rows).toEqual([{ updated_at: null }]);
});

test("remplacer le texte garde le dossier et l'historique, et renouvelle les passages", async () => {
  const folder = (await t.as("authenticated", ALICE, "insert into public.folders (name) values ('Finances') returning id")).rows[0].id;
  await t.as("authenticated", ALICE, `update public.resources set folder_id = '${folder}'`);
  expect(await found(ALICE, "trente")).toHaveLength(1);
  await t.db.exec(`update public.resources set indexed = true where id = '${id}'`);

  const path = `${await t.spaceOf(ALICE)}/regles-2.txt`;
  await t.as("service_role", "", `update public.resources set storage_path = '${path}', size_bytes = 40, status = 'ready',
    content = 'Le plafond est de quarante euros.', updated_at = now() where id = '${id}'`);

  expect((await t.as("authenticated", ALICE, "select name, folder_id, indexed, updated_at is not null as dated from public.resources")).rows)
    .toEqual([{ name: "regles.txt", folder_id: folder, indexed: false, dated: true }]);
  expect((await t.as("authenticated", ALICE, "select content, embedding from public.resource_passages")).rows)
    .toEqual([{ content: "Le plafond est de quarante euros.", embedding: null }]);
  expect(await found(ALICE, "trente")).toHaveLength(0);
  expect(await found(ALICE, "quarante")).toHaveLength(1);
  expect((await t.as("authenticated", ALICE, "select resource_id, excerpt from public.search_results order by excerpt desc limit 1")).rows)
    .toEqual([{ resource_id: id, excerpt: expect.stringContaining("trente") }]);
});

test.each(["updated_at = now()", "storage_path = 'x'", "content = 'x'", "size_bytes = 1", "mime_type = 'x'"])("un compte connecté ne peut pas écrire « %s »", async (change) => {
  await expect(t.as("authenticated", ALICE, `update public.resources set ${change}`)).rejects.toThrow(/permission denied/);
});

test("un compte ne choisit pas la date à l'ajout", async () => {
  await expect(t.as("authenticated", BOB, `insert into public.resources (name, storage_path, mime_type, size_bytes, updated_at)
    values ('b.txt', '${await t.spaceOf(BOB)}/b.txt', 'text/plain', 1, now())`)).rejects.toThrow(/permission denied/);
});

test("un autre compte ne voit ni le document mis à jour, ni son texte", async () => {
  expect((await t.as("authenticated", BOB, "select updated_at from public.resources")).rows).toEqual([]);
  expect((await t.as("authenticated", BOB, "select content from public.resource_passages")).rows).toEqual([]);
  expect(await found(BOB, "quarante")).toEqual([]);
  await expect(t.as("anon", "", "select updated_at from public.resources")).rejects.toThrow(/permission denied/);
});
