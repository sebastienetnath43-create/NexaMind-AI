import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { ALICE, BOB, CAROL, createTestDatabase, type TestDatabase } from "./supabase-database";

let t: TestDatabase;

beforeAll(async () => {
  t = await createTestDatabase();
  for (const file of ["20261228120000_resources", "20261229120000_private_spaces", "20261229150000_search_history", "20261229180000_semantic_search", "20261229210000_daily_limits"]) {
    await t.migrate(`${file}.sql`);
  }
}, 60_000);
afterAll(() => t?.db.close());
beforeEach(() => t.db.exec("delete from public.daily_usage; update public.usage_limits set per_day = 3 where kind = 'search'"));

const consume = async (uid: string, kind = "search", amount = 1) =>
  (await t.as("authenticated", uid, `select public.consume_daily_usage('${kind}', ${amount}) as ok`)).rows[0].ok;
const used = async () => (await t.db.query<{ used: number }>("select used from public.daily_usage order by used")).rows.map((row) => row.used);

test("autorise jusqu'au plafond, puis refuse sans compter", async () => {
  expect([await consume(ALICE), await consume(ALICE), await consume(ALICE), await consume(ALICE)]).toEqual([true, true, true, false]);
  expect(await used()).toEqual([3]);
});

test("refuse un lot qui dépasserait le plafond, dès la première demande ou ensuite", async () => {
  expect(await consume(ALICE, "search", 4)).toBe(false);
  expect(await consume(ALICE, "search", 2)).toBe(true);
  expect(await consume(ALICE, "search", 2)).toBe(false);
  expect(await consume(ALICE, "search", 1)).toBe(true);
});

test("compte séparément chaque compte et chaque type", async () => {
  await consume(ALICE, "search", 3);
  expect(await consume(ALICE)).toBe(false);
  expect(await consume(BOB)).toBe(true);
  expect(await consume(ALICE, "passage", 20)).toBe(true);
});

test("repart de zéro le lendemain", async () => {
  await consume(ALICE, "search", 3);
  await t.db.exec("update public.daily_usage set day = day - 1");
  expect(await consume(ALICE)).toBe(true);
});

test("un plafond à zéro bloque tout", async () => {
  await t.db.exec("update public.usage_limits set per_day = 0 where kind = 'search'");
  expect(await consume(ALICE)).toBe(false);
});

test("refuse une quantité négative, un type inconnu et un compte sans espace", async () => {
  await expect(consume(ALICE, "search", -5)).rejects.toThrow(/positive/);
  await expect(consume(ALICE, "search", 0)).rejects.toThrow(/positive/);
  await expect(consume(ALICE, "autre")).rejects.toThrow(/inconnu/);
  await expect(consume(CAROL)).rejects.toThrow(/inconnu/);
});

test("un compte ne peut ni lire ni modifier les plafonds et compteurs", async () => {
  for (const sql of ["select * from public.daily_usage", "delete from public.daily_usage", "update public.daily_usage set used = 0",
    "select * from public.usage_limits", "update public.usage_limits set per_day = 9999"]) {
    await expect(t.as("authenticated", ALICE, sql)).rejects.toThrow(/permission denied/);
  }
  await expect(t.as("anon", "", "select public.consume_daily_usage('search')")).rejects.toThrow(/permission denied/);
});
