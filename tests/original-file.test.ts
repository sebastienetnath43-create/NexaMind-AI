import { beforeEach, expect, test, vi } from "vitest";
import { GET } from "@/app/(workspace)/ressources/[id]/original/route";

const ID = "22222222-2222-4222-8222-222222222222";
const mocks = vi.hoisted(() => ({ read: vi.fn(), sign: vi.fn(), session: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  requireAuthenticatedClient: async (path: string) => {
    mocks.session(path);
    const query = { select: () => query, eq: () => query, maybeSingle: mocks.read };
    return { from: () => query, storage: { from: () => ({ createSignedUrl: mocks.sign }) } };
  },
}));

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.read.mockResolvedValue({ data: { storage_path: "espace/a.pdf" }, error: null });
  mocks.sign.mockResolvedValue({ data: { signedUrl: "https://exemple.invalid/a.pdf?token=t" }, error: null });
});

const open = (id = ID) => GET(new Request("http://localhost:3000"), { params: Promise.resolve({ id }) });

test("ouvre le PDF d'origine par un lien temporaire, jamais gardé en mémoire", async () => {
  const response = await open();
  expect(response.status).toBe(303);
  expect(response.headers.get("location")).toBe("https://exemple.invalid/a.pdf?token=t");
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(mocks.sign).toHaveBeenCalledWith("espace/a.pdf", 300);
});

test("sans session, aucun lien n'est créé et la personne revient au document après connexion", async () => {
  mocks.session.mockImplementation(() => { throw new Error("redirection"); });
  await expect(open()).rejects.toThrow("redirection");
  expect(mocks.session).toHaveBeenCalledWith(`/ressources/${ID}`);
  expect(mocks.sign).not.toHaveBeenCalled();
});

test.each([
  ["le document d'un autre compte ou retiré", ID, null],
  ["un fichier qui n'est pas un PDF", ID, { storage_path: "espace/a.md" }],
  ["une adresse invalide", "<script>", { storage_path: "espace/a.pdf" }],
])("refuse %s", async (_label, id, data) => {
  mocks.read.mockResolvedValue({ data, error: null });
  const response = await open(id);
  expect(response.status).toBe(404);
  expect(await response.text()).not.toContain("script");
  expect(mocks.sign).not.toHaveBeenCalled();
});

test.each([{ status: 400, statusCode: "404" }, { status: 404, statusCode: "NoSuchKey" }])("un fichier absent du stockage est signalé comme tel", async (error) => {
  mocks.sign.mockResolvedValue({ data: null, error: { message: "Object not found", ...error } });
  const response = await open();
  expect(response.status).toBe(404);
  expect(await response.text()).toContain("n’existe plus");
});

test("un espace de stockage introuvable n'est pas présenté comme un fichier supprimé", async () => {
  mocks.sign.mockResolvedValue({ data: null, error: { message: "Bucket not found", status: 400, statusCode: "404" } });
  expect((await open()).status).toBe(503);
  expect(console.error).toHaveBeenCalled();
});

test("une panne est expliquée, sans message technique", async () => {
  mocks.sign.mockResolvedValue({ data: null, error: new Error("détail technique") });
  const refused = await open();
  expect(refused.status).toBe(503);
  expect(await refused.text()).not.toContain("détail technique");
  mocks.read.mockResolvedValue({ data: null, error: { message: "panne" } });
  expect((await open()).status).toBe(503);
});
