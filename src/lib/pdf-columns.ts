/** Morceau de texte d'une page PDF, dans l'ordre du fichier. « y » augmente vers le haut. */
export type PdfTextItem = { str: string; x: number; y: number; width: number; fontSize: number; hasEOL: boolean; /** Texte qui n'est pas écrit de gauche à droite. */ isRotated: boolean };

type Segment = { text: string; start: number; end: number; y: number; size: number };

/** Nombre de passages d'une colonne à l'autre à partir duquel l'ordre du fichier mélange les phrases. */
const MIN_SWITCHES = 4;
/** Une cellule de tableau est plus courte qu'une ligne de texte rédigé. */
const MIN_LINE_LENGTH = 20;
/** Écart maximal entre deux lignes d'un même paragraphe, en hauteurs de texte : l'interligne 1,5 de Word atteint 1,85. */
const MAX_LINE_GAP = 2;
/** Numéro ou puce d'une liste. */
const MAX_MARKER_LENGTH = 3;
/** Mots suivis d'un point qui ne finit pas une phrase. */
const ABBREVIATIONS = /(?<!\p{L})(?:apt|art|av|bat|bât|bd|boul|chap|cf|dept|dépt|env|ex|fig|max|min|no|nb|p|réf|ref|resp|tel|tél|vol)\.\s/giu;

/**
 * Texte d'une page. L'ordre du fichier est gardé, sauf quand il est clairement faux :
 * - des lignes de deux colonnes enregistrées de gauche à droite ;
 * - des blocs enregistrés sans suivre leur place, fréquents dans les affiches et présentations.
 * Dans le doute, rien n'est changé : une ligne de tableau perdue fausserait une réponse.
 */
export function getPageText(items: PdfTextItem[]) {
  // La place d'un texte tourné ne dit pas son ordre de lecture : une page surtout tournée reste telle quelle.
  const [turned, straight] = [true, false].map((side) => items.filter((item) => item.isRotated === side && item.str.trim()));
  const count = (list: PdfTextItem[]) => list.reduce((total, { str }) => total + str.length, 0);
  if (count(turned) > count(straight)) return joinItems(items);
  const segments = getSegments(straight);
  const ordered = orderColumns(orderBlocks(segments));
  if (ordered.every((segment, index) => segment === segments[index])) return joinItems(items);
  // Une mention verticale dans la marge est lue après le reste.
  return joinSegments(ordered) + (turned.length ? `\n${joinItems(turned)}` : "");
}

function joinSegments(ordered: Segment[]) {
  return ordered.map((segment, index) => {
    const previous = ordered[index - 1];
    if (!previous) return segment.text;
    return (isSameLine(previous, segment) && segment.start >= previous.end ? " " : "\n") + segment.text;
  }).join("");
}

/** Texte dans l'ordre du fichier, avec ses fins de ligne. Une fin de ligne est ajoutée là où le PDF n'en signale pas. */
function joinItems(items: PdfTextItem[]) {
  let text = "";
  let previous: PdfTextItem | null = null;
  for (const item of items) {
    const isBlank = !item.str.trim();
    if (!isBlank && previous && !/\s$/.test(text) && isNewBlock(item, previous)) text += "\n";
    text += item.str + (item.hasEOL ? "\n" : "");
    if (!isBlank) previous = item;
  }
  return text;
}

/** Un exposant est décalé de moins que sa propre hauteur ; un nouveau bloc l'est davantage. */
function isNewBlock(item: PdfTextItem, previous: PdfTextItem) {
  if (item.isRotated !== previous.isRotated) return true;
  const isFar = (distance: number) => Math.abs(distance) > Math.min(item.fontSize, previous.fontSize) * 1.2;
  // Une ligne verticale avance vers le haut ou vers le bas : seul un décalage dans les deux sens la termine.
  return isFar(item.y - previous.y) && (!item.isRotated || isFar(item.x - previous.x));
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
    // Un exposant, plus petit et relevé, reste sur la ligne : la plus grande des deux tailles sert de repère.
    if (last && Math.abs(last.y - y) < Math.max(last.size, fontSize) * 0.5 && gap > -last.size && gap < last.size) {
      last.text += (gap > last.size * 0.15 && !/\s$/.test(last.text) ? " " : "") + str;
      last.end = x + width;
    } else segments.push({ text: str, start: x, end: x + width, y, size: fontSize || 1 });
  }
  return segments;
}

type Span = { start: number; end: number };

/** Vrai si l'un est au-dessus de l'autre sur la moitié de sa largeur : un simple débordement ne compte pas. */
function overlaps(a: Span, b: Span) {
  return Math.min(a.end, b.end) - Math.max(a.start, b.start) >= Math.min(a.end - a.start, b.end - b.start) * 0.5;
}

/** Vrai si b est nettement au-dessus de a. */
function isAbove(b: Segment, a: Segment) {
  return b.y - a.y > Math.min(a.size, b.size) * 0.5;
}

/**
 * Remet de haut en bas des blocs enregistrés dans le désordre. La page est coupée là où un groupe est
 * entièrement au-dessus de l'autre : un en-tête enregistré en dernier passe en premier, sans toucher au reste.
 */
function orderBlocks(segments: Segment[]): Segment[] {
  const cuts = findCuts(segments);
  // La coupe du milieu limite le nombre d'étapes.
  const cut = cuts[Math.floor(cuts.length / 2)];
  if (!cut) return isMixed(segments) ? sortByPlace(segments) : segments;
  const parts = [segments.slice(0, cut.index), segments.slice(cut.index)];
  return (cut.isReversed ? parts.reverse() : parts).flatMap(orderBlocks);
}

/** Endroits de la liste où tout ce qui suit est plus bas, ou plus haut (« isReversed »), que tout ce qui précède. */
function findCuts(segments: Segment[]) {
  const before = getExtents(segments);
  const after = getExtents(segments.toReversed()).reverse();
  const cuts: { index: number; isReversed: boolean }[] = [];
  for (let index = 1; index < segments.length; index++) {
    const [first, second] = [before[index - 1], after[index]];
    if (isAbove(first.lowest, second.highest)) cuts.push({ index, isReversed: false });
    // Sans recouvrement, c'est une seconde colonne qui commence plus haut : elle reste à sa place.
    else if (isAbove(second.lowest, first.highest) && overlaps(first, second)) cuts.push({ index, isReversed: true });
  }
  return cuts;
}

/** Étendue des morceaux lus jusqu'à chaque position. */
function getExtents(segments: Segment[]) {
  let extent: (Span & { highest: Segment; lowest: Segment }) | null = null;
  return segments.map((segment) => extent = {
    start: Math.min(extent?.start ?? Infinity, segment.start),
    end: Math.max(extent?.end ?? -Infinity, segment.end),
    highest: extent && extent.highest.y >= segment.y ? extent.highest : segment,
    lowest: extent && extent.lowest.y <= segment.y ? extent.lowest : segment,
  });
}

/** Vrai si un morceau est enregistré après un autre, alors qu'il est placé juste au-dessus, ou que c'est son numéro de liste. */
function isMixed(segments: Segment[]) {
  // Deux colonnes bien enregistrées ne se recouvrent pas : la seconde peut commencer plus haut.
  for (let first = 0; first < segments.length; first++) {
    for (let later = first + 1; later < segments.length; later++) {
      const [a, b] = [segments[first], segments[later]];
      if (isAbove(b, a) && overlaps(b, a)) return true;
      if (b.text.trim().length <= MAX_MARKER_LENGTH && b.end <= a.start && isSameLine(a, b)) return true;
    }
  }
  return false;
}

/** De haut en bas, puis de gauche à droite. Les lignes d'un même paragraphe ou d'une même cellule restent ensemble. */
function sortByPlace(segments: Segment[]) {
  const blocks: Segment[][] = [];
  for (const segment of segments) {
    const last = blocks.at(-1)?.at(-1);
    if (last && isAbove(last, segment) && last.y - segment.y < Math.min(last.size, segment.size) * MAX_LINE_GAP && overlaps(last, segment)) blocks.at(-1)!.push(segment);
    else blocks.push([segment]);
  }
  const rows: { blocks: Segment[][]; lowest: number }[] = [];
  for (const block of blocks.toSorted((a, b) => b[0].y - a[0].y)) {
    const row = rows.at(-1);
    const lowest = block.at(-1)!.y;
    // Côte à côte, même si l'un commence plus bas : une cellule centrée en hauteur reste sur sa ligne.
    if (row && block[0].y > row.lowest - block[0].size * 0.4 && !row.blocks.some((other) => overlaps(getSpan(other), getSpan(block)))) {
      row.blocks.push(block);
      row.lowest = Math.min(row.lowest, lowest);
    } else rows.push({ blocks: [block], lowest });
  }
  return rows.flatMap((row) => row.blocks.toSorted((a, b) => a[0].start - b[0].start)).flat();
}

function getSpan(block: Segment[]): Span {
  return { start: Math.min(...block.map(({ start }) => start)), end: Math.max(...block.map(({ end }) => end)) };
}

/** Suite de lignes, ou deux colonnes à lire l'une après l'autre. */
type Part = Segment[] | { columns: Segment[][] };

/** Lit l'une après l'autre des colonnes enregistrées ligne par ligne. Renvoie le même tableau quand rien n'est à changer. */
function orderColumns(segments: Segment[]): Segment[] {
  let best: { switches: number; parts: Part[] } | null = null;
  for (const limit of new Set(segments.map((segment) => Math.round(segment.start)))) {
    const result = splitAt(segments, limit);
    if (result.switches > (best?.switches ?? 0)) best = result;
  }
  // Une colonne peut elle-même en contenir deux.
  return best ? best.parts.flatMap((part) => Array.isArray(part) ? part : part.columns.flatMap(orderColumns)) : segments;
}

/** Cherche, de part et d'autre de cette abscisse, des colonnes dont les lignes sont mélangées. */
function splitAt(segments: Segment[], limit: number) {
  const parts: Part[] = [];
  let switches = 0;
  let run: { segment: Segment; isRight: boolean }[] = [];
  let lowest = Infinity;

  function flush() {
    const changes = countSwitches(run);
    const columns = changes < MIN_SWITCHES ? [] : [false, true].map((side) => run.filter(({ isRight }) => isRight === side).map(({ segment }) => segment));
    if (columns.length && columns.every(isProse)) {
      switches += changes;
      parts.push({ columns });
    } else parts.push(run.map(({ segment }) => segment));
    run = [];
    lowest = Infinity;
  }

  for (const segment of segments) {
    const isRight = segment.start >= limit - 1;
    const crosses = !isRight && segment.end > limit - segment.size * 0.5;
    // Un titre sur toute la largeur, ou un grand vide avant un pied de page, termine les colonnes.
    if (crosses || lowest - segment.y > segment.size * 3) flush();
    if (crosses) {
      parts.push([segment]);
      continue;
    }
    run.push({ segment, isRight });
    lowest = Math.min(lowest, segment.y);
  }
  flush();
  return { switches, parts };
}

/**
 * Nombre de changements de côté, ou 0 si plusieurs lignes de suite restent du même côté :
 * ce sont alors les cellules d'un tableau, déjà dans le bon ordre.
 */
function countSwitches(run: { segment: Segment; isRight: boolean }[]) {
  let switches = 0;
  let stacked = 0;
  let stackedSinceSwitch = 0;
  for (let index = 1; index < run.length; index++) {
    const [previous, current] = [run[index - 1], run[index]];
    if (previous.isRight !== current.isRight) {
      // Avant le premier changement, ou après le dernier, une colonne peut simplement être plus longue.
      if (switches > 0) stacked += stackedSinceSwitch;
      switches++;
      stackedSinceSwitch = 0;
    } else if (!isSameLine(previous.segment, current.segment)) stackedSinceSwitch++;
  }
  return stacked > switches * 0.2 ? 0 : switches;
}

/** Un texte rédigé a des lignes longues, qui continuent à la ligne suivante, et des phrases qui finissent au milieu d'une ligne. */
function isProse(lines: Segment[]) {
  const lengths = lines.map(({ text }) => text.trim().length).sort((a, b) => a - b);
  if (lengths[Math.floor(lengths.length / 2)] < MIN_LINE_LENGTH) return false;
  if (!lines.some(({ text }) => /\p{Ll}[»)]*[.!?…]\s+\p{Lu}/u.test(text.replace(ABBREVIATIONS, "")))) return false;
  const continued = lines.filter(({ text }, index) => index > 0 && /^\s*\p{Ll}/u.test(text)).length;
  return continued >= (lines.length - 1) / 2;
}
