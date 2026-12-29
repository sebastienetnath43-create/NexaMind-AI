import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createAdminClient } from "@/lib/supabase/admin";

const createClient = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("@supabase/supabase-js", () => ({ createClient }));

beforeEach(() => {
  createClient.mockReset().mockReturnValue({});
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://exemple.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "cle-publique");
});
afterEach(() => vi.unstubAllEnvs());

test("utilise la clé secrète réservée au serveur", () => {
  vi.stubEnv("SUPABASE_SECRET_KEY", "cle-secrete");
  expect(createAdminClient()).not.toBeNull();
  expect(createClient).toHaveBeenCalledWith("https://exemple.test", "cle-secrete", expect.anything());
});

test("sans clé secrète, ne se rabat sur aucune variable publique", () => {
  vi.stubEnv("SUPABASE_SECRET_KEY", "");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_SECRET_KEY", "cle-mal-rangee");
  expect(createAdminClient()).toBeNull();
  expect(createClient).not.toHaveBeenCalled();
});
