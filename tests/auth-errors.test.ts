import { expect, test } from "vitest";
import { getSignupRefusal, isPasswordTooLong, revealsAccount } from "@/lib/auth-errors";

test.each(["over_email_send_rate_limit", "email_address_not_authorized"])("la récupération ne montre pas le refus %s", (code) => {
  expect(revealsAccount(code)).toBe(true);
});

test.each([undefined, "unexpected_failure", "over_request_rate_limit"])("la récupération signale l'échec %s", (code) => {
  expect(revealsAccount(code)).toBe(false);
});

test.each([
  ["email_address_invalid", "refusée"],
  ["email_address_not_authorized", "autre adresse"],
  ["over_email_send_rate_limit", "Patientez"],
  ["over_request_rate_limit", "Patientez"],
  ["signup_disabled", "fermée"],
])("l'inscription explique le refus %s", (code, message) => {
  expect(getSignupRefusal(code)).toContain(message);
});

test("la limite du mot de passe est de 72 octets, comme dans Supabase", () => {
  expect(isPasswordTooLong("a".repeat(72))).toBe(false);
  expect(isPasswordTooLong("a".repeat(73))).toBe(true);
  expect(isPasswordTooLong("é".repeat(37))).toBe(true);
});

test("un refus imprévu garde le message général", () => {
  expect(getSignupRefusal("unexpected_failure")).toBeNull();
});
