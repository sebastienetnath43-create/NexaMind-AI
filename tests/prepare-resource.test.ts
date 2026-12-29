import { beforeEach, expect, test, vi } from "vitest";
import { prepareResource } from "@/app/(workspace)/ressources/actions";

const state = vi.hoisted(() => ({
  /** Réponses successives à la lecture du document. */
  reads: [] as (Record<string, string> | null)[],
  file: null as null | Blob,
  saved: null as null | { id: string },
  updates: [] as { values: Record<string, unknown>; filters: string[][] }[],
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({
  requireAuthenticatedClient: async () => ({
    from: () => {
      const query = { select: () => query, eq: () => query, maybeSingle: async () => ({ data: state.reads.shift() ?? null, error: null }) };
      return query;
    },
    storage: { from: () => ({ download: async () => (state.file ? { data: state.file, error: null } : { data: null, error: new Error("absent") }) }) },
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: () => ({
      update: (values: Record<string, unknown>) => {
        const filters: string[][] = [];
        state.updates.push({ values, filters });
        const query = {
          eq: (name: string, value: string) => { filters.push(["eq", name, value]); return query; },
          neq: (name: string, value: string) => { filters.push(["neq", name, value]); return query; },
          select: () => query,
          maybeSingle: async () => ({ data: state.saved, error: null }),
        };
        return query;
      },
    }),
  }),
}));

const ID = "22222222-2222-4222-8222-222222222222";
const PATH = "espace/fichier.txt";
const GUARDS = [["eq", "id", ID], ["eq", "storage_path", PATH], ["neq", "status", "ready"]];

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  Object.assign(state, { reads: [{ name: "note.txt", storage_path: PATH, status: "processing" }], file: new Blob(["Bonjour"]), saved: { id: ID }, updates: [] });
});

test("une seconde préparation simultanée ne réécrit pas un document déjà prêt", async () => {
  state.saved = null;
  state.reads.push({ status: "ready" });
  expect(await prepareResource(ID)).toEqual({ ok: true });
  expect(state.updates).toEqual([{ values: { status: "ready", content: "Bonjour" }, filters: GUARDS }]);
});

test("un fichier lisible devient prêt avec son texte", async () => {
  expect(await prepareResource(ID)).toEqual({ ok: true });
  expect(state.updates).toEqual([{ values: { status: "ready", content: "Bonjour" }, filters: GUARDS }]);
});

test("un fichier sans texte passe en échec avec une explication", async () => {
  state.file = new Blob(["  \n "]);
  expect(await prepareResource(ID)).toEqual({ ok: false, error: expect.stringContaining("Aucun texte lisible") });
  expect(state.updates).toEqual([{ values: { status: "failed" }, filters: GUARDS }]);
});

test("un fichier introuvable passe en échec et propose de réessayer", async () => {
  state.file = null;
  expect(await prepareResource(ID)).toEqual({ ok: false, error: expect.stringContaining("Réessayez") });
  expect(state.updates).toEqual([{ values: { status: "failed" }, filters: GUARDS }]);
});

test("un document modifié ou retiré entre-temps est signalé", async () => {
  state.saved = null;
  expect(await prepareResource(ID)).toEqual({ ok: false, error: expect.stringContaining("entre-temps") });
});

test("un document déjà prêt, absent ou d'un autre compte n'est pas modifié", async () => {
  state.reads = [{ name: "note.txt", storage_path: PATH, status: "ready" }];
  expect(await prepareResource(ID)).toEqual({ ok: true });
  state.reads = [];
  expect((await prepareResource(ID)).ok).toBe(false);
  expect((await prepareResource("abc")).ok).toBe(false);
  expect(state.updates).toEqual([]);
});
