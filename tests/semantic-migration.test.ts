import { afterAll, beforeAll, expect, test } from "vitest";
import { ALICE, BOB, createTestDatabase, type TestDatabase } from "./supabase-database";

let t: TestDatabase;

/** Vecteur de 768 nombres dont seuls les premiers sont choisis. */
const vector = (...values: number[]) => JSON.stringify([...values, ...Array(768 - values.length).fill(0)]);
const WATER = vector(1);
const FOOD = vector(0, 1);

beforeAll(async () => {
  t = await createTestDatabase();
  for (const file of ["20261228120000_resources", "20261229120000_private_spaces", "20261229150000_search_history", "20261229180000_semantic_search"]) {
    await t.migrate(`${file}.sql`);
  }
  await addReady(ALICE, "climat.txt", "La sécheresse touche les nappes.", WATER);
  await addReady(ALICE, "repas.txt", "Le plafond du déjeuner est de 30 euros.", FOOD);
  await addReady(ALICE, "sans-vecteur.txt", "Un manuel de jardinage.");
  await addReady(BOB, "bob.txt", "La sécheresse vue par Bob.", WATER);
}, 60_000);

afterAll(() => t?.db.close());

async function addReady(uid: string, name: string, content: string, embedding?: string) {
  const id = (await t.add(uid, name, name)).rows[0].id as string;
  await t.as("service_role", "", `update public.resources set status = 'ready', content = '${content}' where id = '${id}'`);
  if (embedding) await save(id, [{ position: 0, embedding }]);
  return id;
}

async function save(id: string, items: { position: number; embedding: string }[]) {
  const json = `[${items.map((item) => `{"position":${item.position},"embedding":${item.embedding}}`).join(",")}]`;
  return (await t.as("service_role", "", `select public.save_passage_embeddings('${id}', '${json}') as remaining`)).rows[0].remaining;
}

async function search(uid: string, query: string, embedding: string | null) {
  const { rows } = await t.as("authenticated", uid,
    `select public.search_resources(search_query => '${query}', query_embedding => ${embedding ? `'${embedding}'` : "null"}, min_similarity => 0.63) as id`);
  return (await t.as("authenticated", uid,
    `select resource_name as name, by_meaning, excerpt from public.search_results where search_id = '${rows[0].id}' order by position`)).rows;
}

const isIndexed = async (id: string) => (await t.db.query<{ indexed: boolean }>(`select indexed from public.resources where id = '${id}'`)).rows[0].indexed;

test("trouve par le sens un document qui ne contient pas les mots", async () => {
  expect(await search(ALICE, "manque pluie", WATER)).toEqual([
    { name: "climat.txt", by_meaning: true, excerpt: expect.stringContaining("La sécheresse touche les nappes") },
  ]);
});

test("un document trouvé par les mots et par le sens n'apparaît qu'une fois", async () => {
  expect(await search(ALICE, "sécheresse", WATER)).toMatchObject([{ name: "climat.txt", by_meaning: false }]);
});

test("réunit les documents trouvés par les mots et ceux trouvés par le sens", async () => {
  const rows = await search(ALICE, "jardinage", FOOD);
  expect(rows.map((row) => [row.name, row.by_meaning])).toEqual([["sans-vecteur.txt", false], ["repas.txt", true]]);
});

test("écarte les passages sous le seuil", async () => {
  expect(await search(ALICE, "volcan", vector(0.62, 0, Math.sqrt(1 - 0.62 ** 2)))).toEqual([]);
  expect(await search(ALICE, "volcan", vector(0.64, 0, Math.sqrt(1 - 0.64 ** 2)))).toHaveLength(1);
});

test("sans vecteur, cherche par mots et le note dans l'historique", async () => {
  expect(await search(ALICE, "volcan", null)).toEqual([]);
  expect(await search(ALICE, "nappes", null)).toHaveLength(1);
  const { rows } = await t.as("authenticated", ALICE, "select used_meaning from public.searches where query = 'nappes'");
  expect(rows).toEqual([{ used_meaning: false }]);
});

test("une question faite de mots courants fonctionne", async () => {
  expect(await search(ALICE, "de la", WATER)).toMatchObject([{ name: "climat.txt", by_meaning: true }]);
});

test("la recherche par le sens reste dans l'espace du compte", async () => {
  expect((await search(BOB, "manque pluie", WATER)).map((row) => row.name)).toEqual(["bob.txt"]);
});

test("un document n'est indexé que lorsque tous ses passages ont un vecteur", async () => {
  const id = await addReady(ALICE, "long.txt", "Un mot ordinaire. ".repeat(300));
  const { rows } = await t.db.query(`select position from public.resource_passages where resource_id = '${id}' order by 1`);
  expect(rows).toHaveLength(3);
  expect(await save(id, [{ position: 0, embedding: FOOD }])).toBe(2);
  expect(await isIndexed(id)).toBe(false);
  expect(await save(id, [{ position: 0, embedding: FOOD }, { position: 1, embedding: FOOD }, { position: 2, embedding: FOOD }])).toBe(0);
  expect(await isIndexed(id)).toBe(true);
  await t.as("service_role", "", `update public.resources set content = 'Nouveau texte' where id = '${id}'`);
  expect(await isIndexed(id)).toBe(false);
  await t.as("authenticated", ALICE, `delete from public.resources where id = '${id}'`);
});

test("un compte ne peut ni écrire de vecteur ni se déclarer indexé", async () => {
  await expect(t.as("authenticated", ALICE, "select public.save_passage_embeddings(gen_random_uuid(), '[]')")).rejects.toThrow(/permission denied/);
  await expect(t.as("authenticated", ALICE, "update public.resources set indexed = true")).rejects.toThrow(/permission denied/);
  await expect(t.as("authenticated", ALICE, "update public.resource_passages set embedding = null")).rejects.toThrow(/permission denied/);
  await expect(t.as("anon", "", "select public.search_resources('x')")).rejects.toThrow(/permission denied/);
});
