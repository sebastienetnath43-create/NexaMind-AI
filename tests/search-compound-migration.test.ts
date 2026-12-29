import { readdirSync } from "node:fs";
import { afterAll, beforeAll, expect, test } from "vitest";
import { ALICE, BOB, createTestDatabase, type TestDatabase } from "./supabase-database";

let t: TestDatabase;

beforeAll(async () => {
  t = await createTestDatabase();
  for (const file of readdirSync("supabase/migrations").filter((name) => name.endsWith(".sql")).sort()) await t.migrate(file);
  await addReady(ALICE, "compte-rendu.txt", "Bonjour à tous.");
  await addReady(ALICE, "rapport_annuel.pdf", "Les chiffres.");
  await addReady(ALICE, "D2-remboursements.md", "Le plafond est de 30 euros.");
  await addReady(ALICE, "divers.txt", "Voir le compte-rendu, la version 1.25 et budget.xls sur contact@exemple.fr.");
  await addReady(BOB, "compte-rendu.txt", "Celui de Bob.");
}, 60_000);

afterAll(() => t?.db.close());

async function addReady(uid: string, name: string, content: string) {
  const id = (await t.add(uid, `${uid}-${name}`, name)).rows[0].id;
  await t.as("service_role", "", `update public.resources set status = 'ready', content = '${content}' where id = '${id}'`);
}

async function search(uid: string, query: string) {
  const { rows } = await t.as("authenticated", uid, `select public.search_resources('${query.replaceAll("'", "''")}') as id`);
  return (await t.as("authenticated", uid, `select resource_name, excerpt from public.search_results where search_id = '${rows[0].id}' order by position`)).rows;
}
const names = async (query: string) => (await search(ALICE, query)).map((row) => row.resource_name).sort();

test.each([
  ["D2-remboursements.md", ["D2-remboursements.md"]],
  ["D2-remboursements", ["D2-remboursements.md"]],
  ["rapport_annuel.pdf", ["rapport_annuel.pdf"]],
  ["compte-rendu.txt", ["compte-rendu.txt"]],
  ["compte-rendu", ["compte-rendu.txt", "divers.txt"]],
  ["compte rendu", ["compte-rendu.txt", "divers.txt"]],
])("%j retrouve le document par son nom", async (query, expected) => {
  expect(await names(query)).toEqual(expected);
});

test.each(["1.25", "budget.xls", "contact@exemple.fr"])("%j reste trouvé dans le texte", async (query) => {
  expect(await names(query)).toEqual(["divers.txt"]);
});

test("chaque mot reste exigé", async () => {
  expect(await names("plafond taxi")).toEqual([]);
  expect(await names("plafond de 30 euros")).toEqual(["D2-remboursements.md"]);
  expect(await names("D2-remboursements taxi")).toEqual([]);
});

test.each(["de la", "- . _", "l'", "a\\b & | ! ( ) : *", "'; drop table x; --"])("%j ne provoque pas d'erreur", async (query) => {
  expect(await names(query)).toEqual([]);
});

test("l'extrait met en évidence les mots trouvés", async () => {
  expect((await search(ALICE, "plafond"))[0].excerpt).toContain("\u0002plafond\u0003");
});

test("la recherche reste privée et fermée sans session", async () => {
  expect(await search(BOB, "compte-rendu")).toEqual([{ resource_name: "compte-rendu.txt", excerpt: expect.stringContaining("Bob") }]);
  await expect(t.as("anon", "", "select public.search_resources('x')")).rejects.toThrow(/permission denied/);
});
