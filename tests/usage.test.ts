import { beforeEach, expect, test, vi } from "vitest";
import { searchResources } from "@/app/(workspace)/recherche/actions";
import { indexResource } from "@/app/(workspace)/ressources/actions";

const embedTexts = vi.hoisted(() => vi.fn());
const rpc = vi.hoisted(() => vi.fn());
const adminRpc = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("@/lib/gemini", () => ({ embedTexts, GeminiError: class extends Error {} }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from: () => { const query = { update: () => query, eq: () => query, select: () => query, abortSignal: () => query, maybeSingle: async () => ({ data: { id: "a" }, error: null }) }; return query; }, rpc: adminRpc }) }));
vi.mock("@/lib/supabase/server", () => ({
  requireAuthenticatedClient: async () => ({
    rpc,
    from: (table: string) => {
      const query = {
        select: () => query, eq: () => query, is: () => query, order: () => query,
        maybeSingle: async () => ({ data: { status: "ready", indexed: false }, error: null }),
        limit: async () => ({ data: table === "resource_passages" ? [{ position: 0, content: "a" }, { position: 1, content: "b" }] : [], error: null }),
      };
      return query;
    },
  }),
}));

const ID = "22222222-2222-4222-8222-222222222222";
let usage: { data: boolean | null; error: { code: string; message: string } | null };

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  embedTexts.mockImplementation(async (texts: string[]) => texts.map(() => [1]));
  adminRpc.mockResolvedValue({ data: 0, error: null });
  rpc.mockImplementation(async (name: string) => name === "consume_daily_usage" ? usage : { data: ID, error: null });
});

const searchVector = () => rpc.mock.calls.find(([name]) => name === "search_resources")?.[1].query_embedding;

test("sous le plafond, la recherche utilise Gemini", async () => {
  usage = { data: true, error: null };
  expect(await searchResources("repas")).toEqual({ ok: true, id: ID });
  expect(searchVector()).toBe("[1]");
  expect(rpc).toHaveBeenCalledWith("search_resources", expect.objectContaining({ min_similarity: 0.63 }));
});

test.each([
  ["le plafond est atteint", { data: false, error: null }],
  ["le compteur ne répond pas", { data: null, error: { code: "X", message: "panne" } }],
])("si %s, la recherche continue par mots, sans Gemini", async (_, state) => {
  usage = state;
  expect(await searchResources("repas")).toEqual({ ok: true, id: ID });
  expect(embedTexts).not.toHaveBeenCalled();
  expect(searchVector()).toBeNull();
});

test("l'indexation compte chaque passage du lot", async () => {
  usage = { data: true, error: null };
  expect(await indexResource(ID)).toEqual({ ok: true, remaining: 0 });
  expect(rpc).toHaveBeenCalledWith("consume_daily_usage", { usage_kind: "passage", amount: 2 });
});

test("au plafond, l'indexation s'arrête avant Gemini et l'explique", async () => {
  usage = { data: false, error: null };
  expect(await indexResource(ID)).toEqual({ ok: false, error: expect.stringContaining("limite d’indexation du jour") });
  expect(embedTexts).not.toHaveBeenCalled();
});
