"use server";

import { getQueryError, normalizeQuery } from "@/lib/search";
import { requireAuthenticatedClient } from "@/lib/supabase/server";

export type SearchActionResult = { ok: true; id: string } | { ok: false; error: string };

/** Lance la recherche et l'enregistre dans l'historique ; l'identifiant ouvre la page de résultats. */
export async function searchResources(requested: string): Promise<SearchActionResult> {
  const supabase = await requireAuthenticatedClient("/recherche");
  const query = normalizeQuery(String(requested));
  const queryError = getQueryError(query);
  if (queryError) return { ok: false, error: queryError };

  const { data, error } = await supabase.rpc("search_resources", { search_query: query });
  if (error || !data) {
    console.error("Recherche impossible", error?.code, error?.message);
    return { ok: false, error: "La recherche n’a pas abouti. Réessayez." };
  }
  return { ok: true, id: data as string };
}
