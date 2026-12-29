import { beforeEach, expect, test, vi } from "vitest";
import { removeResource } from "@/app/(workspace)/ressources/actions";

const state = vi.hoisted(() => ({
  resource: null as null | { storage_path: string },
  fileError: null as null | Error,
  deleteError: null as null | Error,
  calls: [] as unknown[][],
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({
  requireAuthenticatedClient: async () => ({
    from: (table: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: state.resource, error: null }) }) }),
      delete: () => ({ eq: async (name: string, value: string) => { state.calls.push(["ligne", table, name, value]); return { error: state.deleteError }; } }),
    }),
    storage: { from: (bucket: string) => ({ remove: async (paths: string[]) => { state.calls.push(["fichier", bucket, ...paths]); return { error: state.fileError }; } }) },
  }),
}));

const ID = "22222222-2222-4222-8222-222222222222";
const FILE = ["fichier", "resources", "espace/a.txt"];
const ROW = ["ligne", "resources", "id", ID];

beforeEach(() => Object.assign(state, { resource: { storage_path: "espace/a.txt" }, fileError: null, deleteError: null, calls: [] }));

test("supprime le fichier, puis le document", async () => {
  expect(await removeResource(ID)).toEqual({ ok: true });
  expect(state.calls).toEqual([FILE, ROW]);
});

test("garde le document si son fichier n'a pas pu être supprimé", async () => {
  state.fileError = new Error("panne");
  expect(await removeResource(ID)).toEqual({ ok: false, error: expect.stringContaining("Réessayez") });
  expect(state.calls).toEqual([FILE]);
});

test("signale un retrait inachevé, à relancer", async () => {
  state.deleteError = new Error("panne");
  expect(await removeResource(ID)).toEqual({ ok: false, error: expect.stringContaining("Réessayez") });
});

test("ne supprime rien pour un document absent ou d'un autre compte", async () => {
  state.resource = null;
  await removeResource(ID);
  await removeResource("abc");
  expect(state.calls).toEqual([]);
});
