import { expect, test } from "vitest";
import { buildFolderName, selectFolder } from "@/lib/folders";

test("nettoie les espaces d'un nom de dossier", () => {
  expect(buildFolderName("  Projets   2027 ")).toEqual({ name: "Projets 2027" });
});

test.each(["", "   ", "a\u0000b", "x".repeat(81)])("refuse le nom %j", (name) => {
  expect(buildFolderName(name)).toHaveProperty("error");
});

const folders = [{ id: "f1", name: "Projets" }];
const resources = [{ id: "a", folder_id: "f1" }, { id: "b", folder_id: null }];

test.each([
  [undefined, ["a", "b"], null],
  ["aucun", ["b"], null],
  ["f1", ["a"], folders[0]],
])("filtre la liste pour %s", (requested, ids, folder) => {
  const selection = selectFolder(requested, folders, resources);
  expect(selection).toMatchObject({ found: true, folder });
  expect(selection.resources.map((resource) => resource.id)).toEqual(ids);
});

test("signale un dossier qui n'existe plus", () => {
  expect(selectFolder("supprime", folders, resources)).toEqual({ found: false, folder: null, resources: [] });
});
