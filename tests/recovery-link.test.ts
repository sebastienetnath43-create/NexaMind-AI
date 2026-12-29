import { expect, test } from "vitest";
import { hasRejectedRecoveryLink } from "@/lib/recovery-link";

test.each([
  ["un code non échangé, demandé dans un autre navigateur", "?code=abc", ""],
  ["un lien expiré", "?error=access_denied&error_code=otp_expired", ""],
  ["un lien expiré signalé dans le fragment", "", "#error=access_denied"],
  ["un lien d'un autre type, resté dans le fragment", "", "#access_token=abc&type=recovery"],
])("refuse %s", (_label, search, hash) => {
  expect(hasRejectedRecoveryLink(search, hash)).toBe(true);
});

test("accepte l'adresse dont Supabase a retiré le code", () => {
  expect(hasRejectedRecoveryLink("", "")).toBe(false);
});
