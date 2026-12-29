import { beforeEach, expect, test, vi } from "vitest";
import { replaceResourceFile } from "@/app/(workspace)/ressources/replace-action";
import { indexResource } from "@/app/(workspace)/ressources/actions";

const state = vi.hoisted(() => ({
  resource: null as null | Record<string, unknown>,
  usedPath: null as null | string,
  file: null as null | Blob,
  saved: null as null | { id: string },
  saveError: null as null | { code: string },
  admin: true,
  update: vi.fn(), filters: vi.fn(), removeNew: vi.fn(), removeOld: vi.fn(), adminRpc: vi.fn(), embed: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/gemini", () => ({ embedTexts: state.embed, GeminiError: class extends Error {} }));
vi.mock("@/lib/usage", () => ({ consumeDailyUsage: async () => "allowed" }));
vi.mock("@/lib/supabase/server", () => ({
  requireAuthenticatedClient: async () => ({
    from: (table: string) => {
      let column = "";
      const query = {
        select: () => query, is: () => query, order: () => query,
        eq: (name: string) => { column = name; return query; },
        single: async () => ({ data: { id: SPACE }, error: null }),
        limit: async () => ({ data: [{ position: 0, content: "ancien" }], error: null }),
        maybeSingle: async () => {
          if (table === "resources" && column === "storage_path") return { data: state.usedPath ? { id: "autre" } : null, error: null };
          return { data: state.resource && { ...state.resource }, error: null };
        },
      };
      return query;
    },
    storage: { from: () => ({
      download: async () => (state.file ? { data: state.file, error: null } : { data: null, error: new Error("absent") }),
      remove: state.removeNew,
    }) },
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => state.admin ? {
    rpc: state.adminRpc,
    from: () => ({
      update: (values: unknown) => {
        state.update(values);
        const query = {
          eq: (name: string, value: string) => { state.filters(name, value); return query; },
          select: () => query,
          maybeSingle: async () => ({ data: state.saveError ? null : state.saved, error: state.saveError }),
        };
        return query;
      },
    }),
    storage: { from: () => ({ remove: state.removeOld }) },
  } : null,
}));

const ID = "22222222-2222-4222-8222-222222222222";
const SPACE = "11111111-1111-4111-8111-111111111111";
const FILE = "33333333-3333-4333-8333-333333333333";
const OLD = `${SPACE}/ancien.md`;
const NEW = `${SPACE}/${FILE}.md`;

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  Object.assign(state, {
    resource: { name: "Règles.md", storage_path: OLD, status: "ready", indexed: false },
    usedPath: null, file: new Blob(["Nouveau texte"]), saved: { id: ID }, saveError: null, admin: true,
  });
  state.removeNew.mockResolvedValue({ error: null });
  state.removeOld.mockResolvedValue({ error: null });
});

function expectOldVersionKept() {
  expect(state.removeOld).not.toHaveBeenCalled();
  expect(state.removeNew).toHaveBeenCalledWith([NEW]);
}

test("remplace le texte et le fichier en gardant le nom, puis supprime l'ancien fichier", async () => {
  expect(await replaceResourceFile(ID, NEW)).toEqual({ ok: true });
  const values = state.update.mock.calls[0][0];
  expect(values).toEqual({
    storage_path: NEW, mime_type: "text/markdown", size_bytes: 13, status: "ready", content: "Nouveau texte", updated_at: expect.any(String),
  });
  expect(state.filters.mock.calls).toEqual([["id", ID], ["storage_path", OLD]]);
  expect(state.removeOld).toHaveBeenCalledWith([OLD]);
  expect(state.removeNew).not.toHaveBeenCalled();
});

test("l'extension du nom suit le nouveau format", async () => {
  await replaceResourceFile(ID, `${SPACE}/${FILE}.txt`);
  expect(state.update).toHaveBeenCalledWith(expect.objectContaining({ name: "Règles.txt", mime_type: "text/plain" }));
});

test("un nouveau format qui rend le nom trop long est refusé", async () => {
  state.resource!.name = `${"x".repeat(252)}.md`;
  const path = `${SPACE}/${FILE}.txt`;
  expect(await replaceResourceFile(ID, path)).toEqual({ ok: false, error: expect.stringContaining("trop long") });
  expect(state.removeNew).toHaveBeenCalledWith([path]);
  expect(state.update).not.toHaveBeenCalled();
});

test("un fichier illisible laisse l'ancienne version intacte", async () => {
  state.file = new Blob(["ceci n'est pas un PDF"]);
  const path = `${SPACE}/${FILE}.pdf`;
  expect(await replaceResourceFile(ID, path)).toEqual({ ok: false, error: expect.stringContaining("ancienne version est conservée") });
  expect(state.update).not.toHaveBeenCalled();
  expect(state.removeOld).not.toHaveBeenCalled();
  expect(state.removeNew).toHaveBeenCalledWith([path]);
});

test("une modification simultanée n'est pas écrasée", async () => {
  state.saved = null;
  expect(await replaceResourceFile(ID, NEW)).toEqual({ ok: false, error: expect.stringContaining("entre-temps") });
  expectOldVersionKept();
});

test("un refus de la base supprime le nouveau fichier ; une réponse perdue ne supprime rien", async () => {
  state.saveError = { code: "23514" };
  expect((await replaceResourceFile(ID, NEW)).ok).toBe(false);
  expectOldVersionKept();
  state.removeNew.mockClear();
  state.saveError = { code: "" };
  expect(await replaceResourceFile(ID, NEW)).toEqual({ ok: false, error: expect.stringContaining("Rechargez") });
  expect(state.removeNew).not.toHaveBeenCalled();
  expect(state.removeOld).not.toHaveBeenCalled();
});

test("le document d'un autre compte est introuvable", async () => {
  state.resource = null;
  expect(await replaceResourceFile(ID, NEW)).toEqual({ ok: false, error: expect.stringContaining("n’existe plus") });
  expect(state.update).not.toHaveBeenCalled();
});

test.each([
  ["d'un autre espace", `44444444-4444-4444-8444-444444444444/${FILE}.md`],
  ["avec un sous-dossier", `${SPACE}/x/${FILE}.md`],
  ["au nom inattendu", `${SPACE}/note.md`],
  ["au format refusé", `${SPACE}/${FILE}.exe`],
])("une adresse de fichier %s est refusée sans rien supprimer", async (_label, path) => {
  expect((await replaceResourceFile(ID, path)).ok).toBe(false);
  expect(state.update).not.toHaveBeenCalled();
  expect(state.removeNew).not.toHaveBeenCalled();
});

test("le fichier d'un autre document n'est ni utilisé ni supprimé", async () => {
  state.usedPath = NEW;
  expect((await replaceResourceFile(ID, NEW)).ok).toBe(false);
  expect(state.update).not.toHaveBeenCalled();
  expect(state.removeNew).not.toHaveBeenCalled();
});

test("sans clé serveur, rien n'est modifié", async () => {
  state.admin = false;
  expect((await replaceResourceFile(ID, NEW)).ok).toBe(false);
  expectOldVersionKept();
});

test("des vecteurs calculés sur l'ancien texte ne sont pas enregistrés après un remplacement", async () => {
  state.embed.mockImplementation(async () => { state.resource!.storage_path = NEW; return [[1]]; });
  expect(await indexResource(ID)).toEqual({ ok: false, error: expect.stringContaining("entre-temps") });
  expect(state.adminRpc).not.toHaveBeenCalled();
});
