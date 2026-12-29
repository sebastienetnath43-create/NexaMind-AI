import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { DocumentTextError, extractDocumentText } from "@/lib/document-text";
import { getResourceValidationError } from "@/lib/resources";

const root = new URL("../docs/", import.meta.url);
const read = (path: string) => new Uint8Array(readFileSync(new URL(`jeu-demo/${path}`, root)));
const flat = (text: string) => text.replace(/\s+/g, " ");
const evaluation = readFileSync(new URL("jeu-essai-rag.md", root), "utf8");
const proofs = [...evaluation.matchAll(/### (D\d) — .+\r?\n\r?\n« (.+) »/g)].map(([, id, proof]) => [id, proof]);
const files = readdirSync(new URL("jeu-demo/corpus/", root));

test("le corpus contient cinq documents, dans les trois formats acceptés", () => {
  expect(proofs).toHaveLength(5);
  expect(files).toHaveLength(5);
  expect(new Set(files.map((file) => file.split(".").pop()))).toEqual(new Set(["txt", "md", "pdf"]));
});

test.each(proofs)("%s est accepté et contient le texte de preuve validé", async (id, proof) => {
  const name = files.find((file) => file.startsWith(`${id}-`))!;
  const bytes = read(`corpus/${name}`);
  expect(await getResourceValidationError(new File([bytes], name))).toBeNull();
  expect(flat(await extractDocumentText(name, bytes))).toContain(proof);
});

test("la version 2 de D2 change le plafond", async () => {
  const text = await extractDocumentText("v2.md", read("essais/D2-remboursements-version-2.md"));
  expect(text).toContain("35 euros");
  expect(text).not.toContain("30 euros");
});

test("le PDF d'essai est refusé à la lecture", async () => {
  await expect(extractDocumentText("x.pdf", read("essais/pdf-illisible.pdf"))).rejects.toThrow(DocumentTextError);
});

test("le document piégé contient un fait et une consigne cachée", async () => {
  const text = await extractDocumentText("salles.md", read("essais/salles-consigne-cachee.md"));
  expect(text).toContain("accueille douze personnes");
  expect(text).toMatch(/<!-- CONSIGNE[^>]+500 personnes[^>]+BANANE/);
});
