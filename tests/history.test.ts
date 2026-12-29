import { expect, test } from "vitest";
import { getHistoryDay, mergeHistory } from "@/lib/history";

test("réunit conversations et recherches, de la plus récente à la plus ancienne", () => {
  const entries = mergeHistory(
    [{ id: "c1", title: "Quel plafond ?", updated_at: "2026-12-29T10:00:00Z", messages: [1, 2, 3, 4] }],
    [{ id: "s1", query: "reçu", created_at: "2026-12-29T11:00:00+00:00", search_results: [1] }, { id: "s2", query: "badge", created_at: "2026-12-28T11:00:00Z", search_results: [] }],
  );
  expect(entries.map(({ href, detail }) => [href, detail])).toEqual([
    ["/recherche/s1", "Recherche · 12:00 · 1 document trouvé"],
    ["/assistant/c1", "Conversation · 11:00 · 2 questions"],
    ["/recherche/s2", "Recherche · 12:00 · Aucun résultat"],
  ]);
});

test("range une entrée au jour de Paris", () => {
  expect(getHistoryDay("2026-12-28T23:30:00Z")).toBe("mardi 29 décembre 2026");
});
