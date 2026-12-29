import { afterAll, beforeAll, expect, test } from "vitest";
import { ALICE, BOB, CAROL, createTestDatabase, type TestDatabase } from "./supabase-database";

let t: TestDatabase;

const drought = "La sécheresse hivernale inquiète les agriculteurs. L’eau des nappes phréatiques baisse.";

beforeAll(async () => {
  t = await createTestDatabase();
  await t.migrate("20261228120000_resources.sql");
  await t.migrate("20261229120000_private_spaces.sql");
  // Un document déjà prêt avant l'arrivée de la recherche.
  await t.add(ALICE, "ancien.txt", "ancien.txt");
  await prepare("ancien.txt", "Un vieux manuel de jardinage.");
  await t.migrate("20261229150000_search_history.sql");
  await t.migrate("20261229180000_semantic_search.sql");

  await t.add(ALICE, "climat.txt", "climat.txt");
  await prepare("climat.txt", drought);
  await t.add(ALICE, "repas.md", "Règles_de_remboursement.md");
  await prepare("repas.md", "Le plafond d'un repas est de 30 euros.");
  await t.add(BOB, "bob.txt", "bob.txt");
  await prepare("bob.txt", "La sécheresse vue par Bob.");
}, 60_000);

afterAll(() => t?.db.close());

/** Comme l'action serveur : écrit le texte avec le rôle service_role. */
async function prepare(file: string, content: string) {
  await t.db.exec("set role service_role;");
  try {
    await t.db.query("update public.resources set status = 'ready', content = $1 where storage_path like '%/' || $2", [content, file]);
  } finally {
    await t.db.exec("reset role;");
  }
}

async function search(uid: string, query: string) {
  const { rows } = await t.as("authenticated", uid, `select public.search_resources('${query.replaceAll("'", "''")}') as id`);
  return rows[0].id as string;
}

async function results(uid: string, query: string) {
  const id = await search(uid, query);
  return (await t.as("authenticated", uid, `select * from public.search_results where search_id = '${id}' order by position`)).rows;
}

const names = async (query: string, uid = ALICE) => (await results(uid, query)).map((row) => row.resource_name);

test.each([
  ["le mot exact", "sécheresse", "climat.txt"],
  ["sans accent", "SECHERESSE", "climat.txt"],
  ["au pluriel", "sécheresses hivernales", "climat.txt"],
  ["avec une apostrophe", "l'eau", "climat.txt"],
  ["dans le nom", "règles", "Règles_de_remboursement.md"],
  ["un mot du nom et un mot du texte", "remboursement repas", "Règles_de_remboursement.md"],
  ["un nombre", "30 euros", "Règles_de_remboursement.md"],
  ["un document prêt avant la migration", "jardinage", "ancien.txt"],
])("retrouve un document : %s", async (_, query, name) => {
  expect(await names(query)).toEqual([name]);
});

test.each(["volcan", "sécheresse volcan", "de la", "?!", "' | \\ & :* ("])("ne trouve rien pour « %s », sans erreur", async (query) => {
  expect(await names(query)).toEqual([]);
});

test("l'extrait entoure les mots trouvés", async () => {
  const [row] = await results(ALICE, "secheresse");
  expect(row.excerpt).toContain("La \u0002sécheresse\u0003 hivernale");
});

test("ignore les documents qui ne sont pas prêts", async () => {
  await t.add(ALICE, "attente.txt", "brouillon.txt");
  expect(await names("brouillon")).toEqual([]);
});

test("chaque compte cherche dans ses documents et lit son historique seulement", async () => {
  expect(await names("sécheresse", BOB)).toEqual(["bob.txt"]);
  const id = await search(ALICE, "nappes");
  for (const sql of [
    `select * from public.searches where id = '${id}'`,
    `select * from public.search_results where search_id = '${id}'`,
    "select * from public.resource_passages where content like '%hivernale%'",
  ]) {
    expect((await t.as("authenticated", ALICE, sql)).rows).toHaveLength(1);
    expect((await t.as("authenticated", BOB, sql)).rows).toHaveLength(0);
    await expect(t.as("anon", "", sql)).rejects.toThrow(/permission denied/);
  }
  await expect(t.as("anon", "", "select public.search_resources('x')")).rejects.toThrow(/permission denied/);
});

test("un compte ne peut pas écrire dans l'historique d'un autre ni changer le sien", async () => {
  const id = await search(ALICE, "nappes");
  const bobResource = (await t.as("authenticated", BOB, "select id from public.resources limit 1")).rows[0].id;
  await expect(t.as("authenticated", BOB,
    `insert into public.search_results values ('${id}', 9, '${bobResource}', 'x', 'x')`)).rejects.toThrow(/row-level security/);
  await expect(t.as("authenticated", ALICE,
    `insert into public.search_results values ('${id}', 9, '${bobResource}', 'x', 'x')`)).rejects.toThrow(/row-level security/);
  await expect(t.as("authenticated", ALICE, "update public.searches set query = 'x'")).rejects.toThrow(/permission denied/);
  await expect(t.as("authenticated", ALICE, "insert into public.resource_passages (resource_id, position, content) select id, 99, 'x' from public.resources")).rejects.toThrow(/permission denied/);
});

test("une recherche vide ou trop longue est refusée et n'est pas enregistrée", async () => {
  for (const query of ["   ", "a".repeat(201)]) await expect(search(ALICE, query)).rejects.toThrow(/searches_query_check/);
});

test("retirer un document garde son nom dans l'historique mais efface l'extrait", async () => {
  await t.add(ALICE, "retrait.txt", "retrait.txt");
  await prepare("retrait.txt", "Une girafe confidentielle.");
  const id = await search(ALICE, "girafe");
  await t.as("authenticated", ALICE, "delete from public.resources where name = 'retrait.txt'");
  const { rows } = await t.db.query(`select resource_id, resource_name, excerpt from public.search_results where search_id = '${id}'`);
  expect(rows).toEqual([{ resource_id: null, resource_name: "retrait.txt", excerpt: null }]);
  expect((await t.db.query("select 1 from public.resource_passages where content like '%girafe%'")).rows).toHaveLength(0);
});

test("supprimer un compte efface ses recherches et ses passages", async () => {
  await t.db.exec(`insert into auth.users values ('${CAROL}')`);
  await t.add(CAROL, "carol.txt", "carol.txt");
  await prepare("carol.txt", "Un ornithorynque.");
  const id = await search(CAROL, "ornithorynque");
  await t.db.exec(`delete from auth.users where id = '${CAROL}'`);
  expect((await t.db.query(`select 1 from public.search_results where search_id = '${id}'`)).rows).toHaveLength(0);
  expect((await t.db.query("select 1 from public.resource_passages where content like '%ornithorynque%'")).rows).toHaveLength(0);
});

test("préparer de nouveau un document ne crée pas de doublons", async () => {
  await prepare("ancien.txt", "Un vieux manuel de jardinage.");
  expect(await names("jardinage")).toEqual(["ancien.txt"]);
  expect((await t.db.query("select 1 from public.resource_passages where content like '%jardinage%'")).rows).toHaveLength(1);
});

test("aucun mot n'est perdu dans un document de 10 Mo", async () => {
  // Environ 10 millions de caractères, avec un mot unique tous les 90 000 environ.
  const filler = "Le rapport annuel décrit les activités de chaque équipe. ";
  let text = "";
  const count = 110;
  for (let i = 0; i < count; i++) text += filler.repeat(1590) + `repere${i}x `;
  await t.add(ALICE, "long.txt", "long.txt");
  const start = performance.now();
  await prepare("long.txt", text);
  const prepared = performance.now();
  const { rows } = await t.db.query<{ found: number }>(
    `select count(*)::int as found from generate_series(0, ${count - 1}) i where exists
      (select 1 from public.resource_passages where search @@ to_tsquery('public.french_unaccent', 'repere' || i || 'x'))`);
  expect(rows[0].found).toBe(count);
  const searchStart = performance.now();
  // Deux mots placés aux deux bouts du document.
  expect(await names("repere0x repere109x")).toEqual(["long.txt"]);
  const rare = performance.now();
  expect(await names("rapport équipe")).toEqual(["long.txt"]);
  console.info(`10 Mo : découpage ${Math.round(prepared - start)} ms, mots rares ${Math.round(rare - searchStart)} ms, mots fréquents ${Math.round(performance.now() - rare)} ms`);
}, 120_000);
