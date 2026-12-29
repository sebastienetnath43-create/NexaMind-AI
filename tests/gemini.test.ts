import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { EMBEDDING_SIZE, embedTexts, GeminiError, generateJson } from "@/lib/gemini";

vi.mock("server-only", () => ({}));
const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubEnv("GEMINI_API_KEY", "cle-de-test");
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

const reply = (count: number, size = EMBEDDING_SIZE) => Response.json({ embeddings: Array.from({ length: count }, () => ({ values: Array(size).fill(0.1) })) });
const run = () => embedTexts(["un", "deux"], "RETRIEVAL_DOCUMENT");

test("envoie les textes et garde la clé hors de l'adresse", async () => {
  fetchMock.mockResolvedValue(reply(2));
  expect(await run()).toHaveLength(2);
  const [url, options] = fetchMock.mock.calls[0];
  expect(url).not.toContain("cle-de-test");
  expect(options.headers["x-goog-api-key"]).toBe("cle-de-test");
  expect(JSON.parse(options.body).requests[1]).toMatchObject({ content: { parts: [{ text: "deux" }] }, taskType: "RETRIEVAL_DOCUMENT", outputDimensionality: 768 });
});

test("explique une limite atteinte", async () => {
  fetchMock.mockResolvedValue(new Response("quota", { status: 429 }));
  await expect(run()).rejects.toThrow(/limite d’utilisation/);
});

test("explique une surcharge passagère", async () => {
  fetchMock.mockResolvedValue(new Response("{}", { status: 503 }));
  await expect(run()).rejects.toThrow(/très sollicité/);
});

test.each([
  ["une panne réseau", () => Promise.reject(new TypeError("fetch failed"))],
  ["une erreur du service", async () => new Response("{}", { status: 500 })],
  ["une réponse incomplète", async () => reply(1)],
  ["un vecteur de mauvaise taille", async () => reply(2, 3)],
])("renvoie une erreur affichable pour %s", async (_, answer) => {
  fetchMock.mockImplementation(answer);
  await expect(run()).rejects.toBeInstanceOf(GeminiError);
});

test("n'appelle pas Gemini sans clé", async () => {
  vi.stubEnv("GEMINI_API_KEY", "");
  await expect(run()).rejects.toThrow(/pas encore configurée/);
  expect(fetchMock).not.toHaveBeenCalled();
});

const answer = (text: string, finishReason = "STOP") => Response.json({ candidates: [{ finishReason, content: { parts: [{ text: "réflexion", thought: true }, { text }] } }] });

test("demande une réponse JSON en séparant les consignes du contenu", async () => {
  fetchMock.mockResolvedValue(answer('{"found":true}'));
  expect(await generateJson("consignes", "contenu", { type: "object" })).toEqual({ found: true });
  const [url, options] = fetchMock.mock.calls[0];
  expect(url).toMatch(/gemini-3\.5-flash-lite:generateContent$/);
  expect(JSON.parse(options.body)).toMatchObject({
    systemInstruction: { parts: [{ text: "consignes" }] },
    contents: [{ role: "user", parts: [{ text: "contenu" }] }],
    generationConfig: { maxOutputTokens: 4096, responseFormat: { text: { mimeType: "APPLICATION_JSON", schema: { type: "object" } } } },
  });
});

test.each([
  ["coupée", () => answer('{"found":true}', "MAX_TOKENS")],
  ["qui n'est pas du JSON", () => answer("Bonjour")],
  ["bloquée par Gemini", () => Response.json({ promptFeedback: { blockReason: "SAFETY" } })],
])("refuse une réponse %s", async (_, response) => {
  fetchMock.mockResolvedValue(response());
  await expect(generateJson("consignes", "contenu", {})).rejects.toBeInstanceOf(GeminiError);
});
