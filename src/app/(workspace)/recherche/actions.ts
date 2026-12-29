"use server";

import { embedTexts } from "@/lib/gemini";
import { getQueryError, MIN_SIMILARITY, normalizeQuery } from "@/lib/search";
import { requireAuthenticatedClient } from "@/lib/supabase/server";

export type SearchActionResult = { ok: true; id: string } | { ok: false; error: string };

/** Lance la recherche et l'enregistre dans l'historique ; l'identifiant ouvre la page de résultats. */
export async function searchResources(requested: string): Promise<SearchActionResult> {
  const supabase = await requireAuthenticatedClient("/recherche");
  const query = normalizeQuery(String(requested));
  const queryError = getQueryError(query);
  if (queryError) return { ok: false, error: queryError };

  // Sans réponse de Gemini, la recherche par mots continue ; la page de résultats le signale.
  const vector = await embedTexts([query], "RETRIEVAL_QUERY").then(([values]) => JSON.stringify(values), () => null);
  const { data, error } = await supabase.rpc("search_resources", { search_query: query, query_embedding: vector, min_similarity: MIN_SIMILARITY });
  if (error || !data) {
    console.error("Recherche impossible", error?.code, error?.message);
    return { ok: false, error: "La recherche n’a pas abouti. Réessayez." };
  }
  return { ok: true, id: data as string };
}
