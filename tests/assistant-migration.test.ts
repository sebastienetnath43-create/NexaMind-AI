import { readdirSync } from "node:fs";
import { afterAll, beforeAll, expect, test } from "vitest";
import { ALICE, BOB, CAROL, createTestDatabase, type TestDatabase } from "./supabase-database";

let t: TestDatabase;

const vector = (...values: number[]) => JSON.stringify([...values, ...Array(768 - values.length).fill(0)]);
const WATER = vector(1);
const FOOD = vector(0, 1);
const OTHER = vector(0, 0, 1);
const TABLES = ["conversations", "messages", "message_sources"];

beforeAll(async () => {
  t = await createTestDatabase();
  // Toutes les migrations du projet, dans l'ordre où elles sont exécutées sur Supabase.
  for (const file of readdirSync(new URL("../supabase/migrations/", import.meta.url)).filter((name) => name.endsWith(".sql")).sort()) await t.migrate(file);
  await addReady(ALICE, "climat.txt", "La sécheresse touche les nappes.", WATER);
  await addReady(ALICE, "repas.txt", "Le plafond du déjeuner est de 30 euros.", FOOD);
  await addReady(ALICE, "jardin.txt", "Un manuel de jardinage.");
  await addReady(BOB, "bob.txt", "La sécheresse vue par Bob.", WATER);
}, 60_000);

afterAll(() => t?.db.close());

async function addReady(uid: string, name: string, content: string, embedding?: string) {
  const id = (await t.add(uid, name, name)).rows[0].id as string;
  await t.as("service_role", "", `update public.resources set status = 'ready', content = '${content}' where id = '${id}'`);
  if (embedding) await t.as("service_role", "", `update public.resource_passages set embedding = '${embedding}' where resource_id = '${id}'`);
  return id;
}

const find = async (uid: string, question: string, embedding: string) => (await t.as("authenticated", uid,
  `select resource_name from public.find_question_passages('${question}', '${embedding}', 0.63)`)).rows.map((row) => row.resource_name);

let counter = 0;
const newId = () => `33333333-3333-4333-8333-${String(++counter).padStart(12, "0")}`;

async function save(uid: string, resourceId: string | null, id = newId(), exchange = id) {
  const sources = JSON.stringify(resourceId ? [{ resource_id: resourceId, resource_name: "climat.txt", excerpt: "La sécheresse" }] : []);
  await t.as("authenticated", uid, `select public.save_exchange('${id}', '${exchange}', 'Quel climat ?', 'Sec.', '${sources}')`);
  return id;
}

const resourceOf = async (uid: string, name: string) => (await t.as("authenticated", uid, `select id from public.resources where name = '${name}'`)).rows[0].id as string;

test("retrouve les passages proches par le sens ou contenant tous les mots", async () => {
  expect(await find(ALICE, "manque de pluie", WATER)).toEqual(["climat.txt"]);
  expect(await find(ALICE, "manuel de jardinage", OTHER)).toEqual(["jardin.txt"]);
  expect(new Set(await find(ALICE, "jardinage", FOOD))).toEqual(new Set(["jardin.txt", "repas.txt"]));
});

test.each(["Où est le manuel de jardinage ?", "Quel manuel, et pour quel jardinage ?", "Est-ce un manuel de jardinage ?"])("comprend une question entière sur un document sans vecteur : %s", async (question) => {
  expect(await find(ALICE, question, OTHER)).toEqual(["jardin.txt"]);
});

test("ne renvoie rien pour une question sans rapport ou faite de mots courants", async () => {
  expect(await find(ALICE, "plafond du volcan", OTHER)).toEqual([]);
  expect(await find(ALICE, "de la", OTHER)).toEqual([]);
});

test("respecte le seuil et renvoie 5 passages au plus", async () => {
  expect(await find(ALICE, "volcan", vector(0.62, 0, Math.sqrt(1 - 0.62 ** 2)))).toEqual([]);
  const id = await addReady(ALICE, "long.txt", "Un mot ordinaire. ".repeat(1200), OTHER);
  expect(await find(ALICE, "volcan", OTHER)).toEqual(Array(5).fill("long.txt"));
  await t.as("authenticated", ALICE, `delete from public.resources where id = '${id}'`);
});

test("ignore les documents qui ne sont pas prêts et ceux des autres comptes", async () => {
  expect(await find(BOB, "sécheresse", WATER)).toEqual(["bob.txt"]);
  await t.as("service_role", "", "update public.resources set status = 'failed' where name = 'bob.txt'");
  expect(await find(BOB, "sécheresse", WATER)).toEqual([]);
  await t.as("service_role", "", "update public.resources set status = 'ready' where name = 'bob.txt'");
});

test("enregistre la question, la réponse et ses sources dans l'ordre", async () => {
  const id = await save(ALICE, await resourceOf(ALICE, "climat.txt"));
  const { rows } = await t.as("authenticated", ALICE, `select m.role, m.content, s.resource_name, s.excerpt from public.messages m
    left join public.message_sources s on s.message_id = m.id where conversation_id = '${id}' order by m.position`);
  expect(rows).toEqual([
    { role: "user", content: "Quel climat ?", resource_name: null, excerpt: null },
    { role: "assistant", content: "Sec.", resource_name: "climat.txt", excerpt: "La sécheresse" },
  ]);
});

test("enregistrer deux fois le même échange ne crée pas de doublon", async () => {
  const id = await save(ALICE, null);
  await save(ALICE, null, id);
  expect((await t.db.query(`select 1 from public.messages where conversation_id = '${id}'`)).rows).toHaveLength(2);
});

test("poursuit une conversation dans l'ordre, sans doublon, et la remonte dans l'historique", async () => {
  const id = await save(ALICE, null);
  const later = await save(ALICE, null);
  const exchange = newId();
  await save(ALICE, await resourceOf(ALICE, "climat.txt"), id, exchange);
  await save(ALICE, null, id, exchange);
  const { rows } = await t.as("authenticated", ALICE, `select position, role from public.messages where conversation_id = '${id}' order by position`);
  expect(rows).toEqual([{ position: 0, role: "user" }, { position: 1, role: "assistant" }, { position: 2, role: "user" }, { position: 3, role: "assistant" }]);
  const recent = await t.as("authenticated", ALICE, `select id from public.conversations where id in ('${id}', '${later}') order by updated_at desc`);
  expect(recent.rows.map((row) => row.id)).toEqual([id, later]);
});

test("cinq conversations gardent leurs questions, réponses et sources", async () => {
  const resource = await resourceOf(ALICE, "climat.txt");
  const ids = [];
  for (let index = 0; index < 5; index++) ids.push(await save(ALICE, resource));
  const { rows } = await t.as("authenticated", ALICE, `select count(distinct m.conversation_id)::int as conversations, count(distinct m.id)::int as messages, count(s.*)::int as sources
    from public.messages m left join public.message_sources s on s.message_id = m.id where m.conversation_id in ('${ids.join("','")}')`);
  expect(rows).toEqual([{ conversations: 5, messages: 10, sources: 5 }]);
});

test("isolation : un compte ne peut ni poursuivre ni dater la conversation d'un autre", async () => {
  const id = await save(ALICE, null);
  await expect(save(BOB, null, id, newId())).rejects.toThrow(/refusé|row-level security/);
  await expect(save(BOB, null, newId(), id)).rejects.toThrow(/duplicate key/);
  expect((await t.as("authenticated", BOB, `update public.conversations set updated_at = now() where id = '${id}' returning id`)).rows).toEqual([]);
  expect((await t.db.query(`select 1 from public.messages where conversation_id = '${id}'`)).rows).toHaveLength(2);
});

test("une question qui nomme un document retrouve ses passages, sans ouvrir ceux des autres comptes", async () => {
  await addReady(ALICE, "Guide_accueil.pdf", "Un badge est remis.");
  await addReady(BOB, "Guide_accueil_bob.pdf", "Un badge pour Bob.");
  expect(await find(ALICE, "Que dit le guide accueil ?", OTHER)).toEqual(["Guide_accueil.pdf"]);
  expect(await find(ALICE, "Que dit le guide du volcan ?", OTHER)).toEqual([]);
  expect(await find(ALICE, "Que dit guide accueil bob ?", OTHER)).toEqual(["Guide_accueil.pdf"]);
});

test("un nom de document d'un seul mot ne contourne pas le seuil de pertinence", async () => {
  const id = await addReady(ALICE, "Notes.txt", "Un mot ordinaire.", FOOD);
  expect(await find(ALICE, "Quel est le prix des notes de musique ?", OTHER)).toEqual([]);
  // Le document reste trouvable par son contenu.
  expect(await find(ALICE, "un mot ordinaire", OTHER)).toEqual(["Notes.txt"]);
  await t.as("authenticated", ALICE, `delete from public.resources where id = '${id}'`);
});

test("les plafonds livrés sont ceux de l'architecture", async () => {
  expect((await t.db.query("select kind, per_day from public.usage_limits order by kind")).rows).toEqual([
    { kind: "passage", per_day: 500 }, { kind: "question", per_day: 50 }, { kind: "search", per_day: 100 }, { kind: "summary", per_day: 20 },
  ]);
});

test("les résumés ont leur propre plafond", async () => {
  await t.db.exec("update public.usage_limits set per_day = 1 where kind = 'summary'");
  const consume = async () => (await t.as("authenticated", ALICE, "select public.consume_daily_usage('summary') as ok")).rows[0].ok;
  expect([await consume(), await consume()]).toEqual([true, false]);
});

test("la sécurité par ligne est active sur toutes les tables du projet", async () => {
  const { rows } = await t.db.query("select relname from pg_class where relkind = 'r' and relnamespace = 'public'::regnamespace and not relrowsecurity");
  expect(rows).toEqual([]);
});

test.each(TABLES)("isolation : %s n'est lisible que par son propriétaire", async (table) => {
  await save(ALICE, await resourceOf(ALICE, "climat.txt"));
  expect((await t.as("authenticated", ALICE, `select * from public.${table}`)).rows.length).toBeGreaterThan(0);
  expect((await t.as("authenticated", BOB, `select * from public.${table}`)).rows).toEqual([]);
  await expect(t.as("anon", "", `select * from public.${table}`)).rejects.toThrow(/permission denied/);
});

test.each(TABLES)("isolation : %s ne peut être ni modifiée ni effacée par un compte", async (table) => {
  await expect(t.as("authenticated", ALICE, `delete from public.${table}`)).rejects.toThrow(/permission denied/);
  await expect(t.as("authenticated", ALICE, `update public.${table} set ${table === "conversations" ? "title" : table === "messages" ? "content" : "excerpt"} = 'x'`)).rejects.toThrow(/permission denied/);
});

test("isolation : un compte ne peut pas écrire dans la conversation d'un autre", async () => {
  const id = await save(ALICE, null);
  const message = (await t.as("authenticated", ALICE, `select id from public.messages where conversation_id = '${id}' and position = 1`)).rows[0].id;
  await expect(save(BOB, null, id)).rejects.toThrow(/refusé|row-level security/);
  await expect(t.as("authenticated", BOB, `insert into public.messages (conversation_id, position, role, content) values ('${id}', 2, 'user', 'x')`)).rejects.toThrow(/row-level security/);
  await expect(t.as("authenticated", BOB, `insert into public.message_sources values ('${message}', 1, null, 'x', 'x')`)).rejects.toThrow(/row-level security/);
  await expect(t.as("authenticated", BOB, `insert into public.conversations (id, title, space_id) values ('${newId()}', 'x', '${await t.spaceOf(ALICE)}')`)).rejects.toThrow(/permission denied/);
  expect((await t.db.query(`select 1 from public.messages where conversation_id = '${id}'`)).rows).toHaveLength(2);
});

test("isolation : citer le document d'un autre compte ne crée aucun lien vers lui", async () => {
  const foreign = await resourceOf(BOB, "bob.txt");
  const id = await save(ALICE, foreign);
  expect((await t.db.query(`select resource_id from public.message_sources s join public.messages m on m.id = s.message_id where m.conversation_id = '${id}'`)).rows).toEqual([{ resource_id: null }]);
  const message = (await t.as("authenticated", ALICE, `select id from public.messages where conversation_id = '${id}' and position = 1`)).rows[0].id;
  await expect(t.as("authenticated", ALICE, `insert into public.message_sources values ('${message}', 9, '${foreign}', 'x', 'x')`)).rejects.toThrow(/row-level security/);
});

test("isolation : sans session, les fonctions de l'assistant sont refusées", async () => {
  await expect(t.as("anon", "", `select * from public.find_question_passages('x', '${WATER}', 0)`)).rejects.toThrow(/permission denied/);
  await expect(t.as("anon", "", `select public.save_exchange('${newId()}', '${newId()}', 'x', 'x', '[]')`)).rejects.toThrow(/permission denied/);
});

test("retirer un document cité garde son nom et son extrait", async () => {
  const resource = await addReady(ALICE, "retrait.txt", "Une girafe.", OTHER);
  const id = await save(ALICE, resource);
  await t.as("authenticated", ALICE, `delete from public.resources where id = '${resource}'`);
  const { rows } = await t.as("authenticated", ALICE, `select s.resource_id, s.excerpt from public.message_sources s join public.messages m on m.id = s.message_id where m.conversation_id = '${id}'`);
  expect(rows).toEqual([{ resource_id: null, excerpt: "La sécheresse" }]);
});

test("supprimer un compte efface ses conversations", async () => {
  await t.db.exec(`insert into auth.users values ('${CAROL}')`);
  const id = await save(CAROL, null);
  await t.db.exec(`delete from auth.users where id = '${CAROL}'`);
  expect((await t.db.query(`select 1 from public.messages where conversation_id = '${id}'`)).rows).toEqual([]);
});

test("une question compte dans son propre plafond", async () => {
  await t.db.exec("update public.usage_limits set per_day = 1 where kind = 'question'");
  const consume = async () => (await t.as("authenticated", ALICE, "select public.consume_daily_usage('question') as ok")).rows[0].ok;
  expect([await consume(), await consume()]).toEqual([true, false]);
});
