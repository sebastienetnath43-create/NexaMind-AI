import { expect, test } from "vitest";
import { DocumentTextError, extractDocumentText } from "@/lib/document-text";

const encode = (text: string) => new TextEncoder().encode(text);

/** PDF minimal dont chaque page contient une ligne de texte (ou rien, comme un scan). */
function makePdf(pages: string[]) {
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + i * 2} 0 R`).join(" ")}] >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  for (const [i, text] of pages.entries()) {
    const stream = text ? `BT /F1 12 Tf 72 720 Td (${text}) Tj ET` : "";
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`,
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  }
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((body, i) => {
    const offset = pdf.length;
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return encode(pdf);
}

test("lit un texte UTF-8 et normalise les fins de ligne", async () => {
  expect(await extractDocumentText("note.txt", encode("\uFEFFÉté\r\nDeux  \r\n\r\n\r\n\r\nFin\u0000"))).toBe("Été\nDeux\n\nFin");
});

test("lit un ancien fichier Windows accentué", async () => {
  expect(await extractDocumentText("NOTE.MD", new Uint8Array([0x63, 0x61, 0x66, 0xe9]))).toBe("café");
});

test("lit toutes les pages d'un PDF texte, dans l'ordre", async () => {
  expect(await extractDocumentText("regles.pdf", makePdf(["Plafond de 30 euros", "Avant le 10 du mois"]))).toBe("Plafond de 30 euros\n\nAvant le 10 du mois");
});

test.each([
  ["un PDF sans texte", "scan.pdf", makePdf([""]), "scannés"],
  ["un faux PDF", "faux.pdf", encode("pas un pdf"), "ne peut pas être lu"],
  ["un texte vide", "vide.txt", encode(" \n "), "Aucun texte lisible"],
])("refuse %s avec une explication", async (_label, name, bytes, message) => {
  const attempt = extractDocumentText(name, bytes);
  await expect(attempt).rejects.toThrow(DocumentTextError);
  await expect(attempt).rejects.toThrow(message);
});
