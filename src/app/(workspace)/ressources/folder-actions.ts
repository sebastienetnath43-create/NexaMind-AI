"use server";

import { buildFolderName } from "@/lib/folders";
import { isResourceId } from "@/lib/resources";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import type { ActionResult } from "./actions";

const UNAVAILABLE = "Le service n’a pas répondu. Réessayez dans un instant.";
const FOLDER_NOT_FOUND = "Ce dossier n’existe plus. Rechargez la page.";

/** Codes PostgreSQL : nom déjà pris, dossier absent ou d'un autre compte. */
function explain(error: { code?: string }): ActionResult {
  if (error.code === "23505") return { ok: false, error: "Vous avez déjà un dossier avec ce nom." };
  if (error.code === "23503") return { ok: false, error: FOLDER_NOT_FOUND };
  return { ok: false, error: UNAVAILABLE };
}

export async function createFolder(requestedName: string): Promise<ActionResult> {
  const supabase = await requireAuthenticatedClient("/ressources");
  const result = buildFolderName(requestedName);
  if ("error" in result) return { ok: false, error: result.error };
  const { error } = await supabase.from("folders").insert({ name: result.name });
  return error ? explain(error) : { ok: true };
}

export async function renameFolder(id: string, requestedName: string): Promise<ActionResult> {
  const supabase = await requireAuthenticatedClient("/ressources");
  if (!isResourceId(id)) return { ok: false, error: FOLDER_NOT_FOUND };
  const result = buildFolderName(requestedName);
  if ("error" in result) return { ok: false, error: result.error };
  const { data, error } = await supabase.from("folders").update({ name: result.name }).eq("id", id).select("id").maybeSingle();
  if (error) return explain(error);
  return data ? { ok: true } : { ok: false, error: FOLDER_NOT_FOUND };
}

/** La base remet les documents du dossier dans « Sans dossier ». */
export async function removeFolder(id: string): Promise<ActionResult> {
  const supabase = await requireAuthenticatedClient("/ressources");
  if (!isResourceId(id)) return { ok: false, error: FOLDER_NOT_FOUND };
  const { error } = await supabase.from("folders").delete().eq("id", id);
  return error ? explain(error) : { ok: true };
}

export async function moveResource(id: string, folderId: string | null): Promise<ActionResult> {
  const supabase = await requireAuthenticatedClient("/ressources");
  if (!isResourceId(id)) return { ok: false, error: "Ce document n’existe plus. Rechargez la page." };
  if (folderId !== null && !isResourceId(folderId)) return { ok: false, error: FOLDER_NOT_FOUND };
  const { data, error } = await supabase.from("resources").update({ folder_id: folderId }).eq("id", id).select("id").maybeSingle();
  if (error) return explain(error);
  return data ? { ok: true } : { ok: false, error: "Ce document n’existe plus. Rechargez la page." };
}
