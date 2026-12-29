import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { DocumentTextError, extractDocumentText } from "@/lib/document-text";

const encode = (text: string) => new TextEncoder().encode(text);

type Line = [x: number, y: number, text: string];

/** PDF minimal dont chaque page contient une ligne de texte (ou rien, comme un scan), ou des lignes placées. */
function makePdf(pages: (string | Line[])[]) {
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + i * 2} 0 R`).join(" ")}] >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  for (const [i, page] of pages.entries()) {
    const lines: Line[] = typeof page !== "string" ? page : page ? [[72, 720, page]] : [];
    const stream = lines.map(([x, y, text]) => `BT /F1 12 Tf ${x} ${y} Td (${text}) Tj ET`).join("\n");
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

// PDF fictif en deux colonnes.
const LEFT = ["La pluie manque depuis le mois", "de novembre et les nappes sont", "au plus bas. Les agriculteurs", "attendent encore le printemps", "pour semer leurs champs."];
const RIGHT = ["Le conseil propose de limiter", "les arrosages. Les communes", "affichent la consigne dans les", "mairies et sur leur site, avec", "les dates de chaque mesure."];
const column = (x: number, lines: string[], top = 700) => lines.map((text, i): Line => [x, top - i * 15, text]);
const byRow = (...columns: Line[][]) => columns[0].flatMap((_, i) => columns.map((lines) => lines[i]));
const TITLE: Line = [72, 740, "Un bulletin fictif sur la pluie et les nappes phreatiques pendant tout un hiver"];
const FOOTER: Line = [72, 60, "Page 1"];

test("un PDF en colonnes enregistré ligne par ligne ne mélange pas les phrases", async () => {
  const page = [TITLE, ...byRow(column(72, LEFT), column(320, RIGHT)), FOOTER];
  expect(await extractDocumentText("bulletin.pdf", makePdf([page]))).toBe([TITLE[2], ...LEFT, ...RIGHT, FOOTER[2]].join("\n"));
});

test("le PDF d'essai en colonnes est lu dans l'ordre", async () => {
  const bytes = readFileSync(new URL("../docs/jeu-demo/essais/bulletin-deux-colonnes.pdf", import.meta.url));
  const text = (await extractDocumentText("bulletin.pdf", new Uint8Array(bytes))).replace(/\s+/g, " ");
  expect(text).toContain("La nappe est descendue de douze mètres, et les agriculteurs attendent la fin du mois de mars pour semer. Le conseil demande");
});

test("remet de haut en bas les blocs d'une affiche", async () => {
  const key: Line[] = [[60, 450, "80 %"], [60, 700, "Le lac de Brume baisse aussi au printemps."], [60, 400, "des plages du lac"], [60, 360, "sont plus larges que d habitude"]];
  const list: Line[] = [[67, 599, "1"], [117, 595, "trier les papiers ;"], [117, 550, "fermer la salle ;"], [117, 500, "rendre la clef."], [67, 554, "2"], [67, 504, "3"], [60, 650, "Avant de partir :"]];
  expect(await extractDocumentText("affiche.pdf", makePdf([key, list]))).toBe([
    "Le lac de Brume baisse aussi au printemps.\n80 %\ndes plages du lac\nsont plus larges que d habitude",
    "Avant de partir :\n1 trier les papiers ;\n2 fermer la salle ;\n3 rendre la clef.",
  ].join("\n\n"));
});

test("un pied de page enregistré en premier ne change pas l'ordre des cellules d'un tableau", async () => {
  const cells = [[72, "Repas avec", "un client"], [230, "Trente euros", "par personne"], [400, "Recu demande", "avant le dix"]] as const;
  const rows = [700, 650, 600].flatMap((y) => cells.flatMap(([x, first, second]): Line[] => [[x, y, first], [x, y - 14, second]]));
  const text = await extractDocumentText("bareme.pdf", makePdf([[[72, 40, "Bareme fictif, page 1 sur 1, a garder toute cette annee"], ...rows]]));
  const row = "Repas avec un client Trente euros par personne Recu demande avant le dix";
  expect(text.replace(/\s+/g, " ")).toBe(`${row} ${row} ${row} Bareme fictif, page 1 sur 1, a garder toute cette annee`);
});

test("remet aussi trois colonnes dans l'ordre", async () => {
  const cut = (lines: string[]) => lines.map((text) => text.slice(0, 24).trim());
  const page = byRow(column(30, cut(LEFT)), column(220, cut(RIGHT)), column(410, cut(LEFT)));
  expect(await extractDocumentText("bulletin.pdf", makePdf([page]))).toBe([...cut(LEFT), ...cut(RIGHT), ...cut(LEFT)].join("\n"));
});

test("garde l'ordre d'un PDF dont les colonnes sont déjà bien enregistrées", async () => {
  const text = await extractDocumentText("bulletin.pdf", makePdf([[TITLE, ...column(72, LEFT), ...column(320, RIGHT), FOOTER]]));
  expect(text.split(/\s*\n\s*/)).toEqual([TITLE[2], ...LEFT, ...RIGHT, FOOTER[2]]);
});

test("reconnaît un texte tourné : une page paysage garde l'ordre du fichier", async () => {
  // Deux lignes écrites de bas en haut ; la seconde commence plus haut sur la page.
  const page = makePdf([[[72, 720, "AAAA"]]]);
  const stream = "BT /F1 12 Tf 0 1 -1 0 100 100 Tm (Le plafond est de trente euros) Tj ET\nBT /F1 12 Tf 0 1 -1 0 120 300 Tm (Le recu est obligatoire) Tj ET";
  const turned = new TextDecoder().decode(page).replace(/<< \/Length \d+ >>\nstream\n[\s\S]*?\nendstream/, () => `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  expect((await extractDocumentText("plan.pdf", encode(turned))).split(/\s*\n\s*/)).toEqual(["Le plafond est de trente euros", "Le recu est obligatoire"]);
});

test("garde les lignes d'un tableau", async () => {
  const names = ["Repas avec un client", "Trajet en train de jour", "Nuit dans un hotel simple", "Achat de fournitures", "Abonnement de transport"];
  const amounts = ["Trente euros par personne", "Prix du billet de seconde", "Quatre-vingt-dix euros", "Vingt euros par mois", "Moitie du prix mensuel"];
  const text = await extractDocumentText("bareme.pdf", makePdf([byRow(column(72, names), column(320, amounts))]));
  expect(text.replace(/\s+/g, " ")).toBe(names.map((name, i) => `${name} ${amounts[i]}`).join(" "));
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
