import { readdirSync, readFileSync } from "node:fs";
import { beforeEach, expect, test, vi } from "vitest";
import { addDemoDocument } from "@/app/(workspace)/ressources/demo-action";
import { DEMO_FILES, getMissingDemoFiles } from "@/lib/demo";

const corpus = new URL("../docs/jeu-demo/corpus/", import.meta.url);
const SPACE = "11111111-1111-4111-8111-111111111111";
const state = vi.hoisted(() => ({ existing: null as null | { id: string }, uploads: [] as unknown[][], removed: [] as string[], inserted: [] as Record<string, unknown>[], insertError: null as null | { code?: string } }));
vi.mock("@/lib/supabase/server", () => ({
  requireAuthenticatedClient: async () => ({
    from: (table: string) => {
      const query = {
        select: () => query, eq: () => query, order: () => query, limit: () => query,
        maybeSingle: async () => ({ data: state.existing, error: null }),
        single: async () => (table === "spaces" ? { data: { id: SPACE }, error: null } : { data: state.insertError ? null : { id: "nouveau" }, error: state.insertError }),
        insert: (values: Record<string, unknown>) => { state.inserted.push(values); return query; },
      };
      return query;
    },
    storage: { from: () => ({
      upload: async (...values: unknown[]) => { state.uploads.push(values); return { error: null }; },
      remove: async (paths: string[]) => { state.removed.push(...paths); return { error: null }; },
    }) },
  }),
}));

beforeEach(() => {
  Object.assign(state, { existing: null, uploads: [], removed: [], inserted: [], insertError: null });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

test("la liste correspond aux fichiers du jeu de démonstration", () => {
  expect(readdirSync(corpus).sort()).toEqual(DEMO_FILES);
});

test.each(DEMO_FILES)("ajoute %s dans l'espace du compte, sans le modifier", async (name) => {
  expect(await addDemoDocument(name)).toEqual({ ok: true, id: "nouveau" });
  const [path, bytes] = state.uploads[0] as [string, Buffer];
  expect(path).toMatch(new RegExp(`^${SPACE}/[0-9a-f-]{36}\\.${name.split(".").pop()}$`));
  expect(bytes.equals(readFileSync(new URL(name, corpus)))).toBe(true);
  expect(state.inserted).toMatchObject([{ name, storage_path: path, size_bytes: bytes.length }]);
});

test("un document déjà présent n'est pas ajouté une seconde fois", async () => {
  state.existing = { id: "ancien" };
  expect(await addDemoDocument(DEMO_FILES[0])).toEqual({ ok: true, id: "ancien" });
  expect(state.uploads).toEqual([]);
});

test("refuse de lire un autre fichier du serveur", async () => {
  expect((await addDemoDocument("../../../package.json")).ok).toBe(false);
  expect(state.uploads).toEqual([]);
});

test("un enregistrement refusé supprime le fichier envoyé, une réponse perdue le garde", async () => {
  state.insertError = { code: "42501" };
  expect((await addDemoDocument(DEMO_FILES[0])).ok).toBe(false);
  expect(state.removed).toHaveLength(1);
  state.insertError = {};
  expect((await addDemoDocument(DEMO_FILES[0])).ok).toBe(false);
  expect(state.removed).toHaveLength(1);
});

test("après un arrêt, seuls les documents absents ou inachevés restent à faire", () => {
  const ready = (name: string, indexed = true) => ({ name, status: "ready" as const, indexed });
  expect(getMissingDemoFiles([])).toEqual(DEMO_FILES);
  expect(getMissingDemoFiles([ready(DEMO_FILES[0]), ready(DEMO_FILES[1], false), ready("autre.txt")])).toEqual(DEMO_FILES.slice(1));
  expect(getMissingDemoFiles(DEMO_FILES.map((name) => ready(name)))).toEqual([]);
});
