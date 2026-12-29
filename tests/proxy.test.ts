import { NextRequest } from "next/server";
import { beforeEach, expect, test, vi } from "vitest";
import { updateSession } from "@/lib/supabase/proxy";

const getClaims = vi.hoisted(() => vi.fn());
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({ auth: { getClaims } }) }));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://projet.invalid");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "cle-de-test");
});

const visit = (path: string) => updateSession(new NextRequest(`http://localhost:3000${path}`));

test("renvoie une personne déconnectée vers la connexion en gardant la page demandée", async () => {
  getClaims.mockResolvedValue({ data: null, error: null });
  const response = await visit("/ressources/abc?x=1");
  expect(response.status).toBe(307);
  const location = new URL(response.headers.get("location")!);
  expect(location.pathname).toBe("/connexion");
  expect(location.searchParams.get("next")).toBe("/ressources/abc?x=1");
});

test.each(["/espace", "/recherche", "/recherche/abc", "/assistant", "/assistant/abc", "/historique"])("protège %s", async (path) => {
  getClaims.mockResolvedValue({ data: null, error: null });
  expect((await visit(path)).status).toBe(307);
});

test.each(["/", "/connexion", "/recuperation", "/espace-public"])("laisse %s accessible sans session", async (path) => {
  getClaims.mockResolvedValue({ data: null, error: null });
  expect((await visit(path)).headers.get("location")).toBeNull();
});

test("une session impossible à vérifier renvoie à la connexion", async () => {
  getClaims.mockRejectedValue(new Error("panne"));
  expect((await visit("/historique")).status).toBe(307);
  // La page de connexion n'attend pas une seconde fois.
  getClaims.mockClear();
  expect((await visit("/connexion")).headers.get("location")).toBeNull();
  expect(getClaims).not.toHaveBeenCalled();
});

test("laisse passer une session valide", async () => {
  getClaims.mockResolvedValue({ data: { claims: { sub: "alice" } }, error: null });
  expect((await visit("/espace")).headers.get("location")).toBeNull();
});

test("laisse une action serveur vérifier elle-même la session expirée", async () => {
  getClaims.mockResolvedValue({ data: null, error: null });
  const request = (method: string, headers: Record<string, string>) =>
    updateSession(new NextRequest("http://localhost:3000/ressources", { method, headers }));
  expect((await request("POST", { "next-action": "abc" })).headers.get("location")).toBeNull();
  expect((await request("POST", {})).status).toBe(307);
  expect((await request("GET", { "next-action": "abc" })).status).toBe(307);
});
