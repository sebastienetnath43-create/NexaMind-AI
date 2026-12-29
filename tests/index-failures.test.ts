import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { indexResource } from "@/app/(workspace)/ressources/actions";
import { GeminiError } from "@/lib/gemini";
import { getResourceStatus } from "@/lib/resources";
import { ALICE, BOB, createTestDatabase, type TestDatabase } from "./supabase-database";

// L'action réelle, avec les vraies règles de la base : seuls Gemini et le compteur sont simulés.
const mocks = vi.hoisted(() => ({ embed: vi.fn(), usage: vi.fn(), db: null as unknown as TestDatabase, during: null as null | (() => Promise<unknown>) }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/gemini", () => ({ embedTexts: mocks.embed, GeminiError: class GeminiError extends Error {} }));
vi.mock("@/lib/usage", () => ({ consumeDailyUsage: mocks.usage }));

/** Traduit en SQL les appels utilisés par l'action. */
function connect(role: string, uid: string) {
  const literal = (value: unknown) => typeof value === "boolean" ? String(value) : `'${String(value).replaceAll("'", "''")}'`;
  return {
    from: (table: string) => {
      const where: string[] = [];
      let sql = "";
      let limit = "";
      let returning = "";
      const run = async () => {
        try {
          return { data: (await mocks.db.as(role, uid, `${sql} ${where.length ? `where ${where.join(" and ")}` : ""} ${limit} ${returning}`)).rows, error: null };
        } catch (error) {
          return { data: null, error: { code: "x", message: String(error) } };
        }
      };
      const query = {
        select: (columns: string) => { if (sql) returning = `returning ${columns}`; else sql = `select ${columns} from public.${table}`; return query; },
        update: (values: Record<string, unknown>) => { sql = `update public.${table} set ${Object.entries(values).map(([name, value]) => `${name} = ${literal(value)}`).join(", ")}`; return query; },
        eq: (name: string, value: unknown) => { where.push(`${name} = ${literal(value)}`); return query; },
        is: (name: string) => { where.push(`${name} is null`); return query; },
        abortSignal: () => query,
        order: () => query,
        limit: (count: number) => { limit = `order by position limit ${count}`; return query; },
        maybeSingle: async () => { const { data, error } = await run(); return { data: data?.[0] ?? null, error }; },
        then: (resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) => run().then(resolve, reject),
      };
      return query;
    },
    rpc: async (_name: string, { target_resource, expected_path, embeddings }: { target_resource: string; expected_path: string; embeddings: unknown }) => {
      await mocks.during?.();
      try {
        return { data: (await mocks.db.as(role, uid, `select public.save_passage_embeddings('${target_resource}', '${expected_path}', '${JSON.stringify(embeddings)}') as remaining`)).rows[0].remaining, error: null };
      } catch (error) {
        return { data: null, error: { code: "x", message: String(error) } };
      }
    },
  };
}
vi.mock("@/lib/supabase/server", () => ({ requireAuthenticatedClient: async () => connect("authenticated", ALICE) }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => connect("service_role", "") }));

let t: TestDatabase;
let id: string;
const VECTOR = [1, ...Array(767).fill(0)];
const read = async (uid = ALICE) => (await t.as("authenticated", uid, `select status, indexed, index_failed from public.resources where id = '${id}'`)).rows[0] as { status: "ready"; indexed: boolean; index_failed: boolean } | undefined;
const label = async () => getResourceStatus((await read())!).label;
const countPassages = async (where = "true") => (await t.db.query<{ n: number }>(`select count(*)::int as n from public.resource_passages where resource_id = '${id}' and ${where}`)).rows[0].n;
const asServer = (sql: string) => t.as("service_role", "", sql);

beforeAll(async () => {
  t = mocks.db = await createTestDatabase();
  for (const file of ["20261228120000_resources", "20261229120000_private_spaces", "20261229150000_search_history", "20261229180000_semantic_search"]) await t.migrate(`${file}.sql`);
  id = (await t.add(ALICE, "note.txt", "note.txt")).rows[0].id as string;
  await asServer(`update public.resources set status = 'ready', content = 'Avant la migration.' where id = '${id}'`);
  await t.migrate("20261231120000_index_failures.sql");
  await t.migrate("20261231150000_index_expected_file.sql");
}, 60_000);

afterAll(() => t?.db.close());

beforeEach(async () => {
  vi.resetAllMocks();
  mocks.during = null;
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.usage.mockResolvedValue("allowed");
  mocks.embed.mockImplementation(async (texts: string[]) => texts.map(() => VECTOR));
  await asServer(`update public.resources set content = 'Un texte court.' where id = '${id}'`);
});

test("un document existant n'est pas marqué en échec", async () => {
  expect(await read()).toEqual({ status: "ready", indexed: false, index_failed: false });
  expect(await label()).toBe("À indexer");
});

test("un échec de Gemini reste visible, puis une relance réussie donne « Prêt »", async () => {
  mocks.embed.mockRejectedValueOnce(new GeminiError("Gemini est très sollicité."));
  expect(await indexResource(id)).toEqual({ ok: false, error: "Gemini est très sollicité." });
  expect(await label()).toBe("Indexation échouée");
  expect(await indexResource(id)).toEqual({ ok: true, remaining: 0 });
  expect(await read()).toEqual({ status: "ready", indexed: true, index_failed: false });
  expect((await t.db.query(`select count(*)::int as n from public.resource_passages where resource_id = '${id}'`)).rows).toEqual([{ n: 1 }]);
});

test.each([["limit", "limite d’indexation du jour"], ["unavailable", "Réessayez"]])("un arrêt du compteur (%s) reste visible, sans appeler Gemini", async (usage, message) => {
  mocks.usage.mockResolvedValue(usage);
  expect(await indexResource(id)).toEqual({ ok: false, error: expect.stringContaining(message) });
  expect(await label()).toBe("Indexation échouée");
  expect(mocks.embed).not.toHaveBeenCalled();
});

test("une relance qui avance, puis s'interrompt, revient à « À indexer » et garde le travail fait", async () => {
  // 25 passages : un lot de 20, puis un reste.
  await asServer(`update public.resources set content = repeat('Un mot ordinaire. ', 3340) where id = '${id}'`);
  mocks.embed.mockRejectedValueOnce(new GeminiError("panne"));
  await indexResource(id);
  expect(await label()).toBe("Indexation échouée");
  const result = await indexResource(id);
  expect(result).toEqual({ ok: true, remaining: expect.any(Number) });
  const { remaining } = result as { remaining: number };
  expect(remaining).toBeGreaterThan(0);
  expect(await label()).toBe("À indexer");

  // La limite du jour arrête la suite sans perdre le premier lot.
  mocks.usage.mockResolvedValueOnce("limit");
  await indexResource(id);
  expect(await label()).toBe("Indexation échouée");
  expect(await countPassages("embedding is null")).toBe(remaining);

  // La reprise n'envoie à Gemini que les passages restants.
  const total = await countPassages();
  mocks.embed.mockClear();
  expect(await indexResource(id)).toEqual({ ok: true, remaining: 0 });
  expect(mocks.embed.mock.calls.map(([texts]) => texts.length)).toEqual([remaining]);
  expect(await label()).toBe("Prêt");
  expect(await countPassages()).toBe(total);
});

test("un nouveau texte efface l'échec de l'ancien", async () => {
  mocks.embed.mockRejectedValueOnce(new GeminiError("panne"));
  await indexResource(id);
  await asServer(`update public.resources set content = 'Nouvelle version.' where id = '${id}'`);
  expect(await label()).toBe("À indexer");
});

test("un fichier remplacé pendant l'appel n'est pas marqué en échec", async () => {
  const path = (await t.db.query<{ storage_path: string }>(`select storage_path from public.resources where id = '${id}'`)).rows[0].storage_path;
  mocks.embed.mockImplementationOnce(async () => {
    await asServer(`update public.resources set storage_path = '${path}-2', content = 'Remplacé.' where id = '${id}'`);
    throw new GeminiError("panne");
  });
  expect(await indexResource(id)).toEqual({ ok: false, error: expect.stringContaining("Rechargez la page") });
  expect(await label()).toBe("À indexer");
});

test("un fichier remplacé juste avant l'enregistrement ne reçoit pas les vecteurs de l'ancien texte", async () => {
  mocks.during = () => asServer(`update public.resources set storage_path = storage_path || '-3', content = 'Remplacé.' where id = '${id}'`);
  expect(await indexResource(id)).toEqual({ ok: false, error: expect.stringContaining("Rechargez la page") });
  expect(await label()).toBe("À indexer");
  expect(await countPassages("embedding is not null")).toBe(0);
});

test("l'échec d'une tentative n'efface pas le succès d'une autre", async () => {
  mocks.embed.mockImplementationOnce(async () => {
    await asServer(`select public.save_passage_embeddings('${id}', (select storage_path from public.resources where id = '${id}'), '[{"position":0,"embedding":${JSON.stringify(VECTOR)}}]')`);
    throw new GeminiError("panne");
  });
  await indexResource(id);
  expect(await label()).toBe("Prêt");
});

test("isolation : seul le serveur écrit cet état, et un autre compte ne le voit pas", async () => {
  await expect(t.as("authenticated", ALICE, "update public.resources set index_failed = true")).rejects.toThrow(/permission denied/);
  await expect(t.as("authenticated", BOB, `insert into public.resources (name, storage_path, mime_type, size_bytes, index_failed)
    values ('b.txt', '${await t.spaceOf(BOB)}/b.txt', 'text/plain', 1, true)`)).rejects.toThrow(/permission denied/);
  await expect(t.as("authenticated", ALICE, "select public.save_passage_embeddings(gen_random_uuid(), 'x', '[]')")).rejects.toThrow(/permission denied/);
  await expect(t.as("anon", "", "select index_failed from public.resources")).rejects.toThrow(/permission denied/);
  expect(await read(BOB)).toBeUndefined();
});
