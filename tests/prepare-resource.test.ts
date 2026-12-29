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
