import type { SupabaseClient } from "@supabase/supabase-js";

/** Types définis dans la table usage_limits, avec leur plafond journalier. */
export type UsageKind = "search" | "passage" | "question" | "summary";

/**
 * Compte une utilisation de Gemini pour le compte connecté, à appeler avant Gemini.
 * Si le compteur ne répond pas, renvoie « unavailable » : ne pas appeler Gemini sans limite.
 */
export async function consumeDailyUsage(supabase: Pick<SupabaseClient, "rpc">, kind: UsageKind, amount = 1): Promise<"allowed" | "limit" | "unavailable"> {
  const { data, error } = await supabase.rpc("consume_daily_usage", { usage_kind: kind, amount });
  if (error) {
    console.error("Compteur d’utilisation indisponible", error.code, error.message);
    return "unavailable";
  }
  return data === true ? "allowed" : "limit";
}
