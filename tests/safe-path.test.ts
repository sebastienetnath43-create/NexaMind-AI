import { expect, test } from "vitest";
import { getSafeInternalPath } from "@/lib/safe-path";

test.each(["/espace", "/ressources/abc?tab=1#haut"])("conserve le chemin interne %s", (path) => {
  expect(getSafeInternalPath(path)).toBe(path);
});

test.each([
  null, undefined, "", "espace", "https://evil.example", "javascript:alert(1)",
  "//evil.example", "/\\evil.example", "/\t/evil.example", "/\n/evil.example", "/.//evil.example", "/x/..//evil.example",
])("refuse %j", (path) => {
  expect(getSafeInternalPath(path)).toBe("/espace");
});
