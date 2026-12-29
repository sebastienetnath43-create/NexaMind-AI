import { beforeEach, expect, test, vi } from "vitest";
import { requireAuthenticatedClient } from "@/lib/supabase/server";

const getClaims = vi.hoisted(() => vi.fn());
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({ auth: { getClaims } }) }));
vi.mock("next/headers", () => ({ cookies: async () => ({ getAll: () => [], set: () => {} }) }));
vi.mock("next/cache", () => ({ io: async () => {} }));
vi.mock("next/navigation", () => ({ redirect: (url: string) => { throw new Error(`redirection ${url}`); } }));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://exemple.invalid");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "cle-publique");
  getClaims.mockReset();
});

test("une session valide donne accès aux données", async () => {
  getClaims.mockResolvedValue({ data: { claims: { sub: "alice" } }, error: null });
  await expect(requireAuthenticatedClient("/ressources")).resolves.toHaveProperty("auth");
});

test.each([
  ["absente", { data: null, error: null }],
  ["sans identité", { data: { claims: {} }, error: null }],
  ["refusée", { data: { claims: { sub: "alice" } }, error: new Error("expirée") }],
])("une session %s renvoie à la connexion", async (_label, answer) => {
  getClaims.mockResolvedValue(answer);
  await expect(requireAuthenticatedClient("/ressources?dossier=aucun")).rejects.toThrow("redirection /connexion?next=%2Fressources%3Fdossier%3Daucun");
});

test("une session invérifiable renvoie à la connexion", async () => {
  getClaims.mockRejectedValue(new Error("panne"));
  await expect(requireAuthenticatedClient("/espace")).rejects.toThrow("redirection /connexion?next=%2Fespace");
});

test("sans configuration Supabase, l'accès est refusé", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  await expect(requireAuthenticatedClient("/espace")).rejects.toThrow("redirection /connexion");
});

test("le retour après connexion reste dans l'application", async () => {
  getClaims.mockResolvedValue({ data: null, error: null });
  await expect(requireAuthenticatedClient("//site.invalid")).rejects.toThrow("redirection /connexion?next=%2Fespace");
});
