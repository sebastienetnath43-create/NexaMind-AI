import { expect, test } from "vitest";
import { getResourceValidationError, MAX_RESOURCE_SIZE } from "@/lib/resources";

test.each(["note.txt", "guide.MD", "dossier.pdf"])("accepte %s", async (name) => {
  expect(await getResourceValidationError(new File(["Bonjour"], name))).toBeNull();
});

test.each([
  ["un format refusé", new File(["x"], "image.png"), "format"],
  ["un fichier vide", new File([], "vide.txt"), "vide"],
  ["un texte blanc", new File(["  \n"], "blanc.md"), "illisible"],
  ["un contenu binaire", new File(["a\u0000b"], "binaire.txt"), "illisible"],
  ["un fichier trop lourd", new File([new Uint8Array(MAX_RESOURCE_SIZE + 1)], "gros.pdf"), "10 Mio"],
])("refuse %s", async (_label, file, message) => {
  expect(await getResourceValidationError(file)).toContain(message);
});
