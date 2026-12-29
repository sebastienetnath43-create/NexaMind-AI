/** Morceau de texte d'une page PDF, dans l'ordre du fichier. « y » augmente vers le haut. */
export type PdfTextItem = { str: string; x: number; y: number; width: number; fontSize: number; hasEOL: boolean };

type Segment = { text: string; start: number; end: number; y: number; size: number };

/** Nombre de passages d'une colonne à l'autre à partir duquel l'ordre du fichier mélange les phrases. */
const MIN_SWITCHES = 4;
/** Une cellule de tableau est plus courte qu'une ligne de texte rédigé. */
const MIN_LINE_LENGTH = 20;
/** Un pied de page tient en quelques morceaux. */
const MAX_FOOTER_SEGMENTS = 3;

/**
 * Texte d'une page. L'ordre du fichier est gardé, sauf quand il mélange les phrases :
 * - des lignes de deux colonnes enregistrées de gauche à droite ;
 * - des blocs enregistrés sans suivre leur place, fréquents dans les affiches et présentations.
 * Un tableau ou une page déjà bien lue n'est pas modifié.
 */
export function getPageText(items: PdfTextItem[]) {
  const segments = getSegments(items);
  const sorted = orderBlocks(segments);
  const ordered = orderColumns(sorted, isProse);
  if (ordered === segments) return getOriginalText(items);
  return ordered.map((segment, index) => {
    const previous = ordered[index - 1];
    if (!previous) return segment.text;
    return (isSameLine(previous, segment) && segment.start >= previous.end ? " " : "\n") + segment.text;
  }).join("");
}

function getOriginalText(items: PdfTextItem[]) {
  let text = "";
  let previous: PdfTextItem | null = null;
  for (const item of items) {
    // Un bloc placé plus haut que le précédent n'est pas signalé : les deux textes seraient collés.
    if (item.str.trim() && previous && !/\s$/.test(text) && !isSameLine({ y: previous.y, size: previous.fontSize }, item)) text += "\n";
    text += item.str + (item.hasEOL ? "\n" : "");
    if (item.str.trim()) previous = item;
  }
  return text;
}

function isSameLine(a: { y: number; size: number }, b: { y: number }) {
  return Math.abs(a.y - b.y) < a.size * 0.4;
}

/** Réunit les morceaux voisins d'une même ligne ; un espace large, comme entre deux colonnes, les sépare. */
function getSegments(items: PdfTextItem[]) {
  const segments: Segment[] = [];
  for (const { str, x, y, width, fontSize } of items) {
    if (!str.trim()) continue;
    const last = segments.at(-1);
    const gap = last ? x - last.end : 0;
    if (last && isSameLine(last, { y }) && gap > -last.size && gap < last.size) {
      last.text += (gap > last.size * 0.15 && !/\s$/.test(last.text) ? " " : "") + str;
      last.end = x + width;
    } else segments.push({ text: str, start: x, end: x + width, y, size: fontSize || 1 });
  }
  return segments;
}

function overlaps(a: Segment, b: Segment) {
  return a.start < b.end && b.start < a.end;
}

/** Vrai si b est nettement au-dessus de a. */
function isAbove(b: Segment, a: Segment) {
  return b.y - a.y > Math.min(a.size, b.size) * 0.5;
}

/** Remet de haut en bas des blocs enregistrés dans le désordre. Renvoie le même tableau quand rien n'est à changer. */
function orderBlocks(segments: Segment[]): Segment[] {
  // Pied de page enregistré avant le texte : seul ce morceau va à la fin.
  const body: Segment[] = [];
  const footer: Segment[] = [];
  for (const segment of segments.toReversed()) {
    const isLowest = body.length > 0 && body.every((later) => isAbove(later, segment)) && body.some((later) => overlaps(later, segment));
    (isLowest ? footer : body).unshift(segment);
  }
  const hasFooter = footer.length <= MAX_FOOTER_SEGMENTS;
  const text = hasFooter ? body : segments;
  // Deux colonnes bien enregistrées ne se recouvrent pas : la seconde peut commencer plus haut.
  const isMixed = text.some((segment, index) => text.slice(index + 1).some((later) => isAbove(later, segment) && overlaps(later, segment)));
  if (isMixed) {
    const rows = sortByPlace(segments);
    // Des cellules ou des colonnes de plusieurs lignes seraient mélangées : ne trier que ce qui peut être relu.
    if (orderColumns(rows, isProse) !== rows || orderColumns(rows, isWide) === rows) return rows;
  }
  return hasFooter && footer.length ? [...body, ...footer] : segments;
}

/** De haut en bas, puis de gauche à droite sur une même ligne. */
function sortByPlace(segments: Segment[]) {
  const rows: Segment[][] = [];
  for (const segment of segments.toSorted((a, b) => b.y - a.y)) {
    const row = rows.at(-1);
    if (row && row[0].y - segment.y < Math.min(row[0].size, segment.size) * 0.4) row.push(segment);
    else rows.push([segment]);
  }
  return rows.flatMap((row) => row.toSorted((a, b) => a.start - b.start));
}

/** Renvoie le même tableau quand rien n'est à changer. */
function orderColumns(segments: Segment[], isColumn: (lines: Segment[]) => boolean): Segment[] {
  let best: { switches: number; ordered: Segment[] } | null = null;
  for (const limit of new Set(segments.map((segment) => Math.round(segment.start)))) {
    const result = splitAt(segments, limit, isColumn);
    if (result.switches > (best?.switches ?? 0)) best = result;
  }
  return best?.ordered ?? segments;
}

/** Sépare en deux colonnes à cette abscisse les suites de lignes qui les mélangent. */
function splitAt(segments: Segment[], limit: number, isColumn: (lines: Segment[]) => boolean) {
  const ordered: Segment[] = [];
  let switches = 0;
  let run: { segment: Segment; isRight: boolean }[] = [];
  let lowest = Infinity;

  function flush() {
    const changes = run.filter(({ isRight }, index) => index > 0 && isRight !== run[index - 1].isRight).length;
    const columns = changes < MIN_SWITCHES ? [] : [false, true].map((side) => run.filter(({ isRight }) => isRight === side).map(({ segment }) => segment));
    if (columns.length && columns.every(isColumn)) {
      switches += changes;
      // Une colonne peut elle-même en contenir deux.
      ordered.push(...columns.flatMap((column) => orderColumns(column, isColumn)));
    } else ordered.push(...run.map(({ segment }) => segment));
    run = [];
    lowest = Infinity;
  }

  for (const segment of segments) {
    const isRight = segment.start >= limit - 1;
    const crosses = !isRight && segment.end > limit - segment.size * 0.5;
    // Un titre sur toute la largeur, ou un grand vide avant un pied de page, termine les colonnes.
    if (crosses || lowest - segment.y > segment.size * 3) flush();
    if (crosses) {
      ordered.push(segment);
      continue;
    }
    run.push({ segment, isRight });
    lowest = Math.min(lowest, segment.y);
  }
  flush();
  return { switches, ordered };
}

function getMedianLength(lines: Segment[]) {
  return lines.map(({ text }) => text.trim().length).sort((a, b) => a - b)[Math.floor(lines.length / 2)];
}

/** Un numéro de liste ou un chiffre clé ne forme pas une colonne. */
function isWide(lines: Segment[]) {
  return getMedianLength(lines) >= MIN_LINE_LENGTH / 2;
}

/** Un texte rédigé a des lignes longues, et des phrases qui continuent à la ligne suivante. */
function isProse(lines: Segment[]) {
  if (getMedianLength(lines) < MIN_LINE_LENGTH) return false;
  const continued = lines.filter(({ text }, index) => index > 0 && /^\s*\p{Ll}/u.test(text)).length;
  return continued >= (lines.length - 1) / 2;
}
