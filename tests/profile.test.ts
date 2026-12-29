import { expect, test } from "vitest";
import { getDisplayName } from "@/lib/profile";

test("lit le nom donné à l'inscription", () => {
  expect(getDisplayName({ user_metadata: { full_name: "  Alex \n Martin " } })).toBe("Alex Martin");
});

test.each([null, undefined, {}, { user_metadata: null }, { user_metadata: {} }, { user_metadata: { full_name: " " } }, { user_metadata: { full_name: 42 } }])(
  "se passe du nom pour %j", (claims) => {
    expect(getDisplayName(claims)).toBeNull();
  });

test("raccourcit un nom trop long", () => {
  expect(getDisplayName({ user_metadata: { full_name: "a".repeat(200) } })).toBe(`${"a".repeat(60)}…`);
});
