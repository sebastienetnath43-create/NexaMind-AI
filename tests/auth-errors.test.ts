import { expect, test } from "vitest";
import { revealsAccount } from "@/lib/auth-errors";

test.each(["over_email_send_rate_limit", "email_address_not_authorized"])("la récupération ne montre pas le refus %s", (code) => {
  expect(revealsAccount(code)).toBe(true);
});

test.each([undefined, "unexpected_failure", "over_request_rate_limit"])("la récupération signale l'échec %s", (code) => {
  expect(revealsAccount(code)).toBe(false);
});
