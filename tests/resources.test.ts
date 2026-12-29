import { expect, test } from "vitest";
import { buildResourceName, getResourceDate, getResourceMimeType, getResourceValidationError, isResourceId, MAX_RESOURCE_SIZE } from "@/lib/resources";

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

test("déduit le type du fichier de son extension", () => {
  expect(["a.PDF", "a.md", "a.txt"].map(getResourceMimeType)).toEqual(["application/pdf", "text/markdown", "text/plain"]);
});

test.each([["  Guide 2027 ", "Guide 2027.pdf"], ["Guide.PDF", "Guide.pdf"], ["v1.2", "v1.2.pdf"]])("renomme %j en gardant l'extension", (input, name) => {
  expect(buildResourceName(input, "ancien.pdf")).toEqual({ name });
});

test.each(["", "   ", ".pdf", "a\nb", "x".repeat(252)])("refuse le nom %j", (input) => {
  expect(buildResourceName(input, "ancien.pdf")).toHaveProperty("error");
});

test("reconnaît un identifiant de ressource", () => {
  expect(isResourceId("00000000-0000-0000-0000-00000000000a")).toBe(true);
  expect(isResourceId("abc")).toBe(false);
});

test("affiche la date de mise à jour quand le fichier a été remplacé", () => {
  const created_at = "2026-12-28T12:00:00Z";
  expect(getResourceDate({ created_at, updated_at: null })).toBe("Ajouté le 28 décembre 2026");
  expect(getResourceDate({ created_at, updated_at: "2026-12-29T12:00:00Z" })).toBe("Mis à jour le 29 décembre 2026");
  // 0 h 30 à Paris : la veille en UTC, l'heure des serveurs de Vercel.
  expect(getResourceDate({ created_at: "2026-12-28T23:30:00Z", updated_at: null })).toBe("Ajouté le 29 décembre 2026");
});
