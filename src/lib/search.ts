export const MAX_QUERY_LENGTH = 200;
/** Limite fixée par la fonction SQL search_resources. */
export const MAX_SEARCH_RESULTS = 20;

export type SearchResult = {
  position: number;
  /** Vide quand le document a été retiré depuis la recherche. */
  resource_id: string | null;
  resource_name: string;
  excerpt: string | null;
};

export function normalizeQuery(query: string) {
  return query.replace(/\s+/g, " ").trim();
}

export function getQueryError(query: string): string | null {
  if (!query) return "Saisissez au moins un mot à rechercher.";
  if (Array.from(query).length > MAX_QUERY_LENGTH) return `Votre recherche est trop longue. Limitez-la à ${MAX_QUERY_LENGTH} caractères.`;
  return null;
}

/** Découpe un extrait selon les caractères 2 et 3 que la base place autour des mots trouvés. */
export function splitExcerpt(excerpt: string) {
  return excerpt.split(/(\u0002[^\u0003]*\u0003)/).filter(Boolean).map((part) =>
    part.startsWith("\u0002") ? { text: part.slice(1, -1), match: true } : { text: part, match: false });
}

export function getResultCount(count: number) {
  if (count === 0) return "Aucun résultat";
  return `${count} document${count === 1 ? "" : "s"} trouvé${count === 1 ? "" : "s"}`;
}

export function formatSearchDate(date: string) {
  return new Date(date).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" });
}
