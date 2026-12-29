import { expect, test } from "vitest";
import { getPageText, type PdfTextItem } from "@/lib/pdf-columns";

/** Morceau de texte placé ; la largeur suit le nombre de caractères. */
const at = (x: number, y: number, str: string, options: Partial<PdfTextItem> = {}): PdfTextItem => {
  const fontSize = options.fontSize ?? 12;
  return { str, x, y, width: str.length * fontSize * 0.5, fontSize, hasEOL: true, isRotated: false, ...options };
};
const flat = (items: PdfTextItem[]) => getPageText(items).replace(/\s+/g, " ").trim();

const SITUATIONS = [["Repas pris avec un client", "hors de la commune"], ["Trajet en train de jour", "entre deux agences voisines"], ["Achat de petites fournitures", "pour une seule equipe"]];
const RULES = [["Remboursement de trente euros", "par personne et par jour"], ["Billet de seconde classe", "sur presentation du recu"], ["Vingt euros au maximum", "chaque mois de travail"]];
const cell = (x: number, row: number, lines: string[]) => lines.map((line, i) => at(x, 700 - row * 40 - i * 14, line));
const table = SITUATIONS.flatMap((lines, row) => [...cell(72, row, lines), ...cell(320, row, RULES[row])]);
const tableText = SITUATIONS.map((lines, row) => [...lines, ...RULES[row]].join(" ")).join(" ");
const HEADER = at(72, 780, "Entreprise fictive, note interne de janvier");

test("chaque règle d'un tableau suit sa situation, même sur deux lignes", () => {
  expect(flat(table)).toBe(tableText);
});

test("un glossaire en minuscules garde ses lignes", () => {
  const terms = ["reunion de lancement", "revue de fin de projet", "bilan de chaque trimestre", "point rapide du matin"];
  const meanings = ["premier echange avec le client", "dernier echange avec le client", "mesure des objectifs prevus", "partage des taches du jour"];
  expect(flat(terms.flatMap((term, i) => [at(72, 700 - i * 15, term), at(320, 700 - i * 15, meanings[i])]))).toBe(terms.map((term, i) => `${term} ${meanings[i]}`).join(" "));
});

test("un en-tête enregistré en dernier passe en premier, sans toucher au tableau", () => {
  expect(flat([...table, HEADER])).toBe(`${HEADER.str} ${tableText}`);
  const amounts = SITUATIONS.flatMap((lines, row) => [...cell(72, row, lines), at(320, 700 - row * 40, `${row + 1}0 €`)]);
  expect(flat([...amounts, HEADER])).toBe(`${HEADER.str} ${SITUATIONS.map((lines, row) => `${lines.join(" ")} ${row + 1}0 €`).join(" ")}`);
});

test("un en-tête enregistré en dernier ne mélange pas deux adresses côte à côte", () => {
  const page = [at(72, 700, "Societe Alpha"), at(72, 686, "12 rue des Lilas"), at(320, 700, "Societe Beta"), at(320, 686, "3 place du Lac"), HEADER];
  expect(flat(page)).toBe(`${HEADER.str} Societe Alpha 12 rue des Lilas Societe Beta 3 place du Lac`);
});

test("même dans une page en désordre, une cellule de deux lignes n'est pas coupée", () => {
  // Le titre du milieu est enregistré à la fin : il n'est ni un en-tête ni un pied de page.
  const page = [HEADER, ...table, at(72, 740, "Bareme des remboursements de l annee")];
  expect(flat(page)).toBe(`${HEADER.str} Bareme des remboursements de l annee ${tableText}`);
});

test("un texte tourné garde l'ordre du fichier et ses lignes entières", () => {
  const turned = (x: number, y: number, str: string, hasEOL: boolean) => at(x, y, str, { hasEOL, isRotated: true });
  const page = [turned(100, 100, "Le plafond est de ", false), turned(100, 210, "trente euros", false), turned(100, 290, " par repas.", true), turned(120, 100, "Le recu est ", false), turned(120, 180, "obligatoire.", true)];
  expect(getPageText(page)).toBe("Le plafond est de trente euros par repas.\nLe recu est obligatoire.\n");
});

test.each([
  ["un exposant", [at(72, 700, "20 m", { fontSize: 10, hasEOL: false }), at(92, 703.6, "2", { fontSize: 7, hasEOL: false }), at(96, 700, "/an", { fontSize: 10, hasEOL: false })], "20 m2/an"],
  ["un ordinal relevé", [at(72, 700, "Le 1", { fontSize: 10, hasEOL: false }), at(92, 704.5, "er", { fontSize: 6, hasEOL: false }), at(98, 700, " janvier", { fontSize: 10, hasEOL: false })], "Le 1er janvier"],
])("%s n'ajoute pas de retour à la ligne", (_label, items, text) => {
  expect(getPageText(items)).toBe(text);
});

test("un bloc placé plus haut n'est pas collé au texte précédent", () => {
  // Colonnes bien enregistrées : le début de la seconde n'est pas signalé par le PDF.
  expect(getPageText([at(72, 700, "Fin du premier bloc"), at(72, 600, "de gauche", { hasEOL: false }), at(320, 700, "Second bloc", { hasEOL: false })])).toBe("Fin du premier bloc\nde gauche\nSecond bloc");
});

test("une colonne plus longue que l'autre est lue jusqu'au bout", () => {
  const left = ["La pluie manque depuis le mois", "de novembre et les nappes sont", "au plus bas. Les agriculteurs", "attendent encore le printemps", "pour semer leurs champs. Ils", "esperent un mois de mars", "plus humide que le dernier", "dans toute la vallee."];
  const right = ["Le conseil propose de limiter", "les arrosages. Les communes", "affichent la consigne dans les", "mairies et sur leur site, avec", "les dates de chaque mesure."];
  const page = left.flatMap((line, i) => [at(72, 700 - i * 15, line), ...(right[i] ? [at(320, 700 - i * 15, right[i])] : [])]);
  expect(flat(page)).toBe([...left, ...right].join(" "));
});

test("un grand tableau en désordre est lu rapidement", () => {
  const items = Array.from({ length: 40 }, (_, r) => Array.from({ length: 8 }, (_, c) =>
    at(40 + c * 160 + ((r * 5 + c) % 9) * 3, 700 - r * 15, "libelle numero ".padEnd(20 + ((r * 7 + c * 3) % 6), "x"), { fontSize: 8 }))).flat();
  const start = performance.now();
  getPageText([HEADER, ...items, at(40, 740, "titre du milieu ".repeat(8), { fontSize: 8 })]);
  expect(performance.now() - start).toBeLessThan(100);
});

// Cas trouvés à la relecture indépendante du 2026-12-29.
const TOP = { hasEOL: true };
const stack = (x: number, y: number, lines: string[], leading = 14) => lines.map((line, i) => at(x, y - i * leading, line, TOP));
const texts = (items: PdfTextItem[]) => items.map(({ str }) => str).join(" ");

test("un en-tête enregistré en dernier ne mélange ni deux colonnes de plusieurs paragraphes, ni deux cartes", () => {
  const columns = [...stack(72, 700, ["Premier paragraphe,", "suite, puis fin."]), ...stack(72, 630, ["Deuxieme paragraphe."]), ...stack(320, 700, ["Troisieme paragraphe,", "suite, puis fin."]), ...stack(320, 630, ["Quatrieme paragraphe."])];
  expect(flat([...columns, HEADER])).toBe(`${HEADER.str} ${texts(columns)}`);
  const cards = [at(72, 700, "Carte Alpha", { fontSize: 14 }), at(72, 676, "Texte alpha"), at(320, 700, "Carte Beta", { fontSize: 14 }), at(320, 676, "Texte beta")];
  expect(flat([...cards, HEADER])).toBe(`${HEADER.str} ${texts(cards)}`);
});

test("un en-tête de quatre lignes, ou des titres de colonnes, enregistrés en dernier passent en premier", () => {
  const head = stack(72, 790, ["Entreprise fictive Alpha", "12 rue des Lilas a Paris", "Telephone 01 00 00 00 00", "Le 3 janvier"]);
  expect(flat([...table, ...head])).toBe(`${texts(head)} ${tableText}`);
  const titles = [72, 180, 320, 430].map((x, i) => at(x, 740, `Titre ${i + 1}`));
  expect(flat([...table, ...titles])).toBe(`${texts(titles)} ${tableText}`);
});

test("en interligne 1,5, une cellule de deux lignes n'est pas coupée", () => {
  const wide = SITUATIONS.flatMap((lines, row) => [...stack(72, 700 - row * 60, lines, 21), ...stack(320, 700 - row * 60, RULES[row], 21)]);
  expect(flat([...wide, HEADER])).toBe(`${HEADER.str} ${tableText}`);
  expect(flat([HEADER, ...wide.slice(0, 4), at(72, 740, "Titre du milieu, large"), ...wide.slice(4)])).toBe(`${HEADER.str} Titre du milieu, large ${tableText}`);
});

test("une cellule centrée en hauteur reste avant la règle de sa ligne", () => {
  const rows = [0, 1, 2].flatMap((row) => [at(72, 686 - row * 60, `Situation ${row + 1}`), ...stack(320, 700 - row * 60, [`Regle ${row + 1}`, "sur trois", "lignes"])]);
  expect(flat([...rows, HEADER])).toBe(`${HEADER.str} ${texts(rows)}`);
  expect(flat([HEADER, ...rows.slice(0, 4), at(72, 740, "Titre du milieu, large"), ...rows.slice(4)])).toBe(`${HEADER.str} Titre du milieu, large ${texts(rows)}`);
});

test("la dernière ligne d'un bloc n'est pas prise pour un pied de page", () => {
  const page = [...stack(72, 700, ["Bailleur : Societe Alpha", "Representee par la gerance", "Siege : 12 rue des Lilas, batiment C, 75012 Paris"]), ...stack(320, 700, ["Locataire : Societe Beta", "Siege : 3 place du Lac"])];
  expect(flat(page)).toBe(texts(page));
});

test("une abréviation n'est pas une fin de phrase", () => {
  const left = ["trajet de la gare a l'av. Foch", "repas du soir avec un client", "nuit dans un hotel simple", "achat de petites fournitures"];
  const right = ["billet rembourse, voir art. L3261", "trente euros par personne", "prix de la chambre seulement", "vingt euros chaque mois"];
  expect(flat(left.flatMap((line, i) => [at(72, 700 - i * 15, line), at(320, 700 - i * 15, right[i])]))).toBe(left.map((line, i) => `${line} ${right[i]}`).join(" "));
});

test("une mention verticale dans la marge n'empêche pas de remettre la page dans l'ordre", () => {
  const credit = at(590, 100, "Photo fictive", { isRotated: true });
  expect(flat([at(60, 450, "80 %"), credit, at(60, 700, "Le lac de Brume baisse"), at(60, 400, "des plages du lac")])).toBe("Le lac de Brume baisse 80 % des plages du lac Photo fictive");
});

test("un pied de page ou un en-tête sans fin de ligne n'est pas collé au texte", () => {
  expect(getPageText([at(72, 700, "Le plafond est de trente euros", { hasEOL: false }), at(72, 60, "Page 1", { hasEOL: false })])).toBe("Le plafond est de trente euros\nPage 1");
  const turned = [at(100, 100, "Premier bloc", { hasEOL: false, isRotated: true }), at(300, 400, "Second bloc", { hasEOL: false, isRotated: true })];
  expect(getPageText(turned)).toBe("Premier bloc\nSecond bloc");
});
