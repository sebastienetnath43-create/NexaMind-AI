"use server";

import { GeminiError, generateJson } from "@/lib/gemini";
import { isResourceId } from "@/lib/resources";
import { buildSummaryInput, readSummary, SUMMARY_INSTRUCTIONS, SUMMARY_SCHEMA, type Summary } from "@/lib/summary";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { consumeDailyUsage } from "@/lib/usage";

export type SummaryResult = { ok: true; summary: Summary } | { ok: false; error: string };

const UNAVAILABLE = "Le résumé n’a pas pu être préparé. Réessayez dans un instant.";

function failure(error: string) {
  return { ok: false as const, error };
}

/** Résume un document du compte à partir de son seul texte. Le résumé est affiché, mais pas enregistré. */
export async function summarizeResource(id: string): Promise<SummaryResult> {
  const valid = isResourceId(String(id));
  const supabase = await requireAuthenticatedClient(valid ? `/ressources/${id}` : "/ressources");
  if (!valid) return failure(UNAVAILABLE);

  // Lu avec les droits de la personne : un autre compte ne trouve pas ce document.
  const { data: resource, error } = await supabase.from("resources").select("name,status,content").eq("id", id).maybeSingle();
  if (error) {
    console.error("Document à résumer indisponible", error.code, error.message);
    return failure(UNAVAILABLE);
  }
  if (!resource) return failure("Cette ressource n’existe plus. Revenez à la liste.");
  if (resource.status !== "ready" || !resource.content) return failure("Le texte du document doit d’abord être préparé.");

  const usage = await consumeDailyUsage(supabase, "summary");
  if (usage === "unavailable") return failure(UNAVAILABLE);
  if (usage === "limit") return failure("Votre limite de résumés du jour est atteinte. Vous pourrez en demander d’autres demain.");

  try {
    const summary = readSummary(await generateJson(SUMMARY_INSTRUCTIONS, buildSummaryInput(resource.name, resource.content), SUMMARY_SCHEMA), resource.content);
    return summary ? { ok: true, summary } : failure(UNAVAILABLE);
  } catch (caught) {
    if (caught instanceof GeminiError) return failure(caught.message);
    console.error("Résumé impossible", caught);
    return failure(UNAVAILABLE);
  }
}
