import { beforeEach, expect, test, vi } from "vitest";
import { summarizeResource } from "@/app/(workspace)/ressources/summary-action";
import { GeminiError } from "@/lib/gemini";
import { MAX_SUMMARY_SOURCE_LENGTH } from "@/lib/summary";

const ID = "22222222-2222-4222-8222-222222222222";
const document = { name: "D2.md", status: "ready", content: "Le plafond est de 30 euros." };
const mocks = vi.hoisted(() => ({ generateJson: vi.fn(), rpc: vi.fn(), read: vi.fn(), session: vi.fn() }));
vi.mock("@/lib/gemini", () => ({ GeminiError: class GeminiError extends Error {}, generateJson: mocks.generateJson }));
vi.mock("@/lib/supabase/server", () => ({
  requireAuthenticatedClient: async (path: string) => {
    mocks.session(path);
    const query = { select: () => query, eq: () => query, maybeSingle: mocks.read };
    return { from: () => query, rpc: mocks.rpc };
  },
}));

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.read.mockResolvedValue({ data: document, error: null });
  mocks.rpc.mockResolvedValue({ data: true, error: null });
  mocks.generateJson.mockResolvedValue({ overview: " Les repas. ", points: ["30 euros au plus", " ", 3] });
});

test("résume le seul document choisi, compté dans le plafond des résumés", async () => {
  expect(await summarizeResource(ID)).toEqual({ ok: true, summary: { overview: "Les repas.", points: ["30 euros au plus"], partial: false } });
  expect(mocks.rpc).toHaveBeenCalledWith("consume_daily_usage", { usage_kind: "summary", amount: 1 });
  expect(JSON.parse(mocks.generateJson.mock.calls[0][1])).toEqual({ document: "D2.md", texte: document.content });
});

test("annonce qu'un document très long n'est résumé qu'en partie", async () => {
  mocks.read.mockResolvedValue({ data: { ...document, content: "a".repeat(MAX_SUMMARY_SOURCE_LENGTH + 1) }, error: null });
  expect(await summarizeResource(ID)).toMatchObject({ ok: true, summary: { partial: true } });
  expect(JSON.parse(mocks.generateJson.mock.calls[0][1]).texte).toHaveLength(MAX_SUMMARY_SOURCE_LENGTH);
});

test("garde sept points au plus", async () => {
  mocks.generateJson.mockResolvedValue({ overview: "Les repas.", points: Array.from({ length: 20 }, (_, index) => `Point ${index + 1}`) });
  const result = await summarizeResource(ID);
  expect(result.ok && result.summary.points).toEqual(["Point 1", "Point 2", "Point 3", "Point 4", "Point 5", "Point 6", "Point 7"]);
});

test("une panne de Gemini est expliquée", async () => {
  mocks.generateJson.mockRejectedValue(new GeminiError("Limite atteinte."));
  expect(await summarizeResource(ID)).toEqual({ ok: false, error: "Limite atteinte." });
});

test.each([[null], [{ overview: "", points: [] }], [{ overview: "x" }]])("une réponse inexploitable n'est pas affichée : %j", async (raw) => {
  mocks.generateJson.mockResolvedValue(raw);
  expect(await summarizeResource(ID)).toEqual({ ok: false, error: expect.stringContaining("Réessayez") });
});

test.each([
  ["plafond atteint", () => mocks.rpc.mockResolvedValue({ data: false, error: null })],
  ["compteur en panne", () => mocks.rpc.mockResolvedValue({ data: null, error: { code: "x" } })],
  ["document absent ou d'un autre compte", () => mocks.read.mockResolvedValue({ data: null, error: null })],
  ["base en panne", () => mocks.read.mockResolvedValue({ data: null, error: { code: "x" } })],
  ["document pas encore lu", () => mocks.read.mockResolvedValue({ data: { ...document, status: "failed", content: null }, error: null })],
  ["session absente", () => mocks.session.mockImplementation(() => { throw new Error("redirection"); })],
])("n'appelle pas Gemini : %s", async (_, arrange) => {
  arrange();
  const result = await summarizeResource(ID).catch(() => ({ ok: false }));
  expect(result.ok).toBe(false);
  expect(mocks.generateJson).not.toHaveBeenCalled();
});
