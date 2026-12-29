import { beforeEach, expect, test, vi } from "vitest";
import { askQuestion } from "@/app/(workspace)/assistant/actions";
import { ANSWER_INSTRUCTIONS, MISSING_ANSWER } from "@/lib/assistant";
import { GeminiError } from "@/lib/gemini";

const ID = "22222222-2222-4222-8222-222222222222";
const THREAD = "44444444-4444-4444-8444-444444444444";
const passage = { resource_id: "d2", resource_name: "D2.md", content: "Le plafond d’un repas est de 30 euros." };
const good = { found: true, answer: "Le plafond est de 30 euros.", sources: [{ passage: 1, quote: "Le plafond d’un repas est de 30 euros." }] };

const mocks = vi.hoisted(() => ({ embedTexts: vi.fn(), generateJson: vi.fn(), rpc: vi.fn(), existing: vi.fn(), recent: vi.fn(), session: vi.fn() }));
vi.mock("@/lib/gemini", () => ({ GeminiError: class GeminiError extends Error {}, embedTexts: mocks.embedTexts, generateJson: mocks.generateJson }));
vi.mock("@/lib/supabase/server", () => ({
  requireAuthenticatedClient: async (path: string) => {
    mocks.session(path);
    const query = { select: () => query, eq: () => query, order: () => query, limit: mocks.recent, maybeSingle: mocks.existing };
    return { from: () => query, rpc: mocks.rpc };
  },
}));

/** Réponses de la base, par fonction SQL. */
let database: Record<string, { data?: unknown; error?: unknown }>;
const calls = (name: string) => mocks.rpc.mock.calls.filter(([called]) => called === name).map(([, values]) => values);

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  database = { consume_daily_usage: { data: true }, find_question_passages: { data: [passage] }, save_exchange: { data: ID } };
  mocks.rpc.mockImplementation(async (name: string) => ({ data: null, error: null, ...database[name] }));
  mocks.existing.mockResolvedValue({ data: null, error: null });
  mocks.recent.mockResolvedValue({ data: [], error: null });
  mocks.embedTexts.mockImplementation(async (texts: string[]) => texts.map((_, index) => [index]));
  mocks.generateJson.mockResolvedValue(good);
});

test("répond à partir des passages et enregistre la réponse avec sa source", async () => {
  expect(await askQuestion(ID, "  Quel  plafond ? ")).toEqual({ ok: true });
  expect(calls("consume_daily_usage")).toEqual([{ usage_kind: "question", amount: 1 }]);
  const [instructions, input] = mocks.generateJson.mock.calls[0];
  expect(instructions).toBe(ANSWER_INSTRUCTIONS);
  expect(JSON.parse(input).passages).toEqual([{ numero: 1, document: "D2.md", texte: passage.content }]);
  expect(calls("save_exchange")).toEqual([{ conversation: ID, exchange: ID, question: "Quel plafond ?", answer: good.answer, sources: [{ resource_id: "d2", resource_name: "D2.md", excerpt: passage.content }] }]);
});

test("sans passage utile, signale l'absence sans demander de réponse à Gemini", async () => {
  database.find_question_passages = { data: [] };
  expect(await askQuestion(ID, "Quel salaire ?")).toEqual({ ok: true });
  expect(mocks.generateJson).not.toHaveBeenCalled();
  expect(calls("save_exchange")).toMatchObject([{ answer: MISSING_ANSWER, sources: [] }]);
});

test("quand les passages ne répondent pas, n'enregistre pas le texte de Gemini", async () => {
  mocks.generateJson.mockResolvedValue({ found: false, answer: "Sans doute 2 000 euros.", sources: [] });
  expect(await askQuestion(ID, "Quel salaire ?")).toEqual({ ok: true });
  expect(calls("save_exchange")).toMatchObject([{ answer: MISSING_ANSWER, sources: [] }]);
});

test("une réponse sans citation vérifiable n'est ni affichée ni enregistrée", async () => {
  mocks.generateJson.mockResolvedValue({ ...good, sources: [{ passage: 1, quote: "Le plafond est de 500 euros." }] });
  expect(await askQuestion(ID, "Quel plafond ?")).toEqual({ ok: false, error: expect.stringContaining("introuvable dans vos documents") });
  expect(calls("save_exchange")).toEqual([]);
});

test("une réponse dont le montant n'est pas dans le document n'est ni affichée ni enregistrée", async () => {
  mocks.generateJson.mockResolvedValue({ ...good, answer: "Le plafond est de 900 euros." });
  expect((await askQuestion(ID, "Quel plafond ?")).ok).toBe(false);
  expect(calls("save_exchange")).toEqual([]);
});

test.each([
  ["le calcul du vecteur", () => mocks.embedTexts.mockRejectedValue(new GeminiError("Limite atteinte."))],
  ["la réponse", () => mocks.generateJson.mockRejectedValue(new GeminiError("Limite atteinte."))],
])("une panne de Gemini pendant %s n'enregistre rien", async (_, fail) => {
  fail();
  expect(await askQuestion(ID, "Quel plafond ?")).toEqual({ ok: false, error: "Limite atteinte." });
  expect(calls("save_exchange")).toEqual([]);
});

test.each([
  ["le plafond du jour est atteint", { data: false }, /limite de questions/],
  ["le compteur ne répond pas", { error: { code: "x" } }, /Réessayez/],
])("n'appelle pas Gemini quand %s", async (_, answer, message) => {
  database.consume_daily_usage = answer;
  expect(await askQuestion(ID, "Quel plafond ?")).toEqual({ ok: false, error: expect.stringMatching(message) });
  expect(mocks.embedTexts).not.toHaveBeenCalled();
});

test("renvoyer une question déjà enregistrée ne crée pas de doublon et n'utilise pas Gemini", async () => {
  mocks.existing.mockResolvedValue({ data: { id: ID }, error: null });
  expect(await askQuestion(ID, "Quel plafond ?")).toEqual({ ok: true });
  expect(mocks.rpc).not.toHaveBeenCalled();
  expect(mocks.embedTexts).not.toHaveBeenCalled();
});

test.each(["find_question_passages", "save_exchange"])("une panne de la base (%s) propose de réessayer", async (name) => {
  database[name] = { error: { code: "x" } };
  expect(await askQuestion(ID, "Quel plafond ?")).toEqual({ ok: false, error: expect.stringContaining("Réessayez") });
});

test("refuse une question vide, trop longue ou un identifiant invalide", async () => {
  for (const [id, question] of [[ID, " "], [ID, "a".repeat(501)], ["abc", "Quel plafond ?"]]) expect((await askQuestion(id, question)).ok).toBe(false);
  expect(mocks.rpc).not.toHaveBeenCalled();
});

test("sans session, rien n'est fait et la question est gardée pour le retour", async () => {
  mocks.session.mockImplementation(() => { throw new Error("redirection"); });
  await expect(askQuestion(ID, "Quel plafond ?")).rejects.toThrow("redirection");
  expect(mocks.session).toHaveBeenCalledWith("/assistant?question=Quel%20plafond%20%3F");
  expect(mocks.rpc).not.toHaveBeenCalled();
});

const earlier = [
  { role: "assistant", content: "30 euros." }, { role: "user", content: "Quel plafond pour un repas ?" },
];

test("une question complémentaire tient compte du fil, avec un seul appel pour les vecteurs", async () => {
  mocks.recent.mockResolvedValue({ data: earlier, error: null });
  expect(await askQuestion(ID, "Et avant quand ?", THREAD)).toEqual({ ok: true });
  expect(mocks.embedTexts.mock.calls).toEqual([[["Et avant quand ?", "Quel plafond pour un repas ? Et avant quand ?"], "RETRIEVAL_QUERY"]]);
  expect(calls("find_question_passages")).toMatchObject([{ question: "Et avant quand ?", query_embedding: "[0]", min_similarity: 0.63 }, { question: "Quel plafond pour un repas ? Et avant quand ?", query_embedding: "[1]", min_similarity: 0.63 }]);
  const input = JSON.parse(mocks.generateJson.mock.calls[0][1]);
  expect(input.echanges_precedents).toEqual([{ question: "Quel plafond pour un repas ?", reponse: "30 euros." }]);
  // Le même passage trouvé deux fois n'est envoyé qu'une fois.
  expect(input.passages).toHaveLength(1);
  expect(calls("save_exchange")).toMatchObject([{ conversation: THREAD, exchange: ID, question: "Et avant quand ?" }]);
});

test("une panne pendant la lecture du fil n'appelle pas Gemini", async () => {
  mocks.recent.mockResolvedValue({ data: null, error: { code: "x" } });
  expect((await askQuestion(ID, "Et avant quand ?", THREAD)).ok).toBe(false);
  expect(mocks.embedTexts).not.toHaveBeenCalled();
});

test("sans session, une question complémentaire revient dans sa conversation", async () => {
  mocks.session.mockImplementation(() => { throw new Error("redirection"); });
  await expect(askQuestion(ID, "Et avant ?", THREAD)).rejects.toThrow("redirection");
  expect(mocks.session).toHaveBeenCalledWith(`/assistant/${THREAD}?question=Et%20avant%20%3F`);
});

test("refuse un identifiant de conversation invalide", async () => {
  expect((await askQuestion(ID, "Et avant ?", "../ressources")).ok).toBe(false);
  expect(mocks.session).toHaveBeenCalledWith("/assistant?question=Et%20avant%20%3F");
  expect(mocks.rpc).not.toHaveBeenCalled();
});
