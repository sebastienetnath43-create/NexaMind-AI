import { expect, test } from "vitest";
import { getQueryError, getResultCount, normalizeQuery, splitExcerpt } from "@/lib/search";

test("réduit les espaces et refuse une recherche vide ou trop longue", () => {
  expect(normalizeQuery("  repas \n  midi ")).toBe("repas midi");
  expect(getQueryError(normalizeQuery(" \t "))).toMatch(/au moins un mot/);
  expect(getQueryError("a".repeat(201))).toMatch(/trop longue/);
  expect(getQueryError("a".repeat(200))).toBeNull();
});

test("repère les mots trouvés dans un extrait", () => {
  expect(splitExcerpt("La \u0002sécheresse\u0003 dure")).toEqual([
    { text: "La ", match: false }, { text: "sécheresse", match: true }, { text: " dure", match: false },
  ]);
  expect(splitExcerpt("sans <b>repère</b>")).toEqual([{ text: "sans <b>repère</b>", match: false }]);
});

test("accorde le nombre de résultats", () => {
  expect([0, 1, 2].map(getResultCount)).toEqual(["Aucun résultat", "1 document trouvé", "2 documents trouvés"]);
});
