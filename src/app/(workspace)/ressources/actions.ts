"use server";

import { DocumentTextError, extractDocumentText } from "@/lib/document-text";
import { embedTexts, GeminiError } from "@/lib/gemini";
import { buildResourceName, isResourceId, RESOURCE_BUCKET } from "@/lib/resources";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { consumeDailyUsage } from "@/lib/usage";

export type ActionResult = { ok: true } | { ok: false; error: string };

export type IndexResult = { ok: true; remaining: number } | { ok: false; error: string };

/** Environ 14 000 tokens : l'offre gratuite de Gemini limite le nombre de tokens par minute. */
const INDEX_BATCH_SIZE = 20;
const NOT_FOUND = "Cette ressource n’existe plus. Revenez à la liste.";
const CHANGED = "Ce document a été modifié ou retiré entre-temps. Rechargez la page.";
/** Le message d'erreur attend cet enregistrement : ne pas le retarder si Supabase est muet. */
const MARK_TIMEOUT = 10_000;
const UNAVAILABLE = "Le service n’a pas répondu. Réessayez dans un instant.";

function failure(error: string) {
  return { ok: false as const, error };
}

/** Extrait le texte du fichier puis passe la ressource à « Prêt » ou « Échec ». Peut être relancée. */
export async function prepareResource(id: string): Promise<ActionResult> {
  const supabase = await requireAuthenticatedClient("/ressources");
  if (!isResourceId(id)) return failure(NOT_FOUND);

  const { data: resource, error } = await supabase.from("resources").select("name,storage_path,status").eq("id", id).maybeSingle();
  if (error) return failure(UNAVAILABLE);
  if (!resource) return failure(NOT_FOUND);
  if (resource.status === "ready") return { ok: true };

  const admin = createAdminClient();
  if (!admin) {
    console.error("SUPABASE_SECRET_KEY est absente : la préparation des documents est impossible.");
    return failure("La préparation des documents n’est pas encore configurée sur le serveur.");
  }

  try {
    const { data: file, error: downloadError } = await supabase.storage.from(RESOURCE_BUCKET).download(resource.storage_path);
    if (downloadError) throw downloadError;

    const content = await extractDocumentText(resource.name, new Uint8Array(await file.arrayBuffer()));
    const { data: saved, error: saveError } = await admin.from("resources").update({ status: "ready", content })
      .eq("id", id).eq("storage_path", resource.storage_path).neq("status", "ready").select("id").maybeSingle();
    if (saveError) throw saveError;
    if (saved) return { ok: true };
    // Déjà prêt grâce à une autre tentative : réécrire le texte effacerait son indexation.
    const { data: latest } = await supabase.from("resources").select("status").eq("id", id).maybeSingle();
    return latest?.status === "ready" ? { ok: true } : failure(CHANGED);
  } catch (caught) {
    // Ne pas écraser un succès obtenu entre-temps par une autre tentative.
    await admin.from("resources").update({ status: "failed" }).eq("id", id).eq("storage_path", resource.storage_path).neq("status", "ready");
    if (caught instanceof DocumentTextError) return failure(caught.message);
    console.error("Préparation du document impossible", caught);
    return failure("La préparation du document n’a pas abouti. Réessayez dans un instant.");
  }
}

/**
 * Garde l'échec visible après un rechargement, sauf si une autre tentative a réussi ou si le fichier a été remplacé.
 * Renvoie faux quand rien n'était à marquer.
 */
async function markIndexFailed(admin: NonNullable<ReturnType<typeof createAdminClient>>, id: string, path: string) {
  const { data, error } = await admin.from("resources").update({ index_failed: true })
    .eq("id", id).eq("storage_path", path).eq("status", "ready").eq("indexed", false)
    .select("id").abortSignal(AbortSignal.timeout(MARK_TIMEOUT)).maybeSingle();
  if (error) console.error("Échec d'indexation non enregistré", error.code, error.message);
  return Boolean(error || data);
}

/** Calcule les vecteurs d'un lot de passages. À relancer jusqu'à ce qu'il n'en reste plus ; le travail fait est conservé. */
export async function indexResource(id: string): Promise<IndexResult> {
  const supabase = await requireAuthenticatedClient("/ressources");
  if (!isResourceId(id)) return failure(NOT_FOUND);

  // Lu avec les droits de la personne : un autre compte ne trouve pas ce document.
  const { data: resource, error } = await supabase.from("resources").select("status,indexed,storage_path").eq("id", id).maybeSingle();
  if (error) return failure(UNAVAILABLE);
  if (!resource) return failure(NOT_FOUND);
  if (resource.indexed) return { ok: true, remaining: 0 };
  if (resource.status !== "ready") return failure("Le texte du document doit d’abord être préparé.");

  const admin = createAdminClient();
  if (!admin) {
    // Sans cette clé, l'échec ne peut pas non plus être enregistré : seul le serveur écrit cet état.
    console.error("SUPABASE_SECRET_KEY est absente : l'indexation des documents est impossible.");
    return failure("La préparation des documents n’est pas encore configurée sur le serveur.");
  }
  const fail = async (message: string) => {
    if (await markIndexFailed(admin, id, resource.storage_path)) return failure(message);
    const { data: current, error: currentError } = await supabase.from("resources").select("storage_path").eq("id", id).maybeSingle();
    return failure(!currentError && current?.storage_path !== resource.storage_path ? CHANGED : message);
  };

  const { data: passages, error: passagesError } = await supabase.from("resource_passages")
    .select("position,content").eq("resource_id", id).is("embedding", null).order("position").limit(INDEX_BATCH_SIZE);
  if (passagesError) return fail(UNAVAILABLE);

  if (passages.length) {
    const usage = await consumeDailyUsage(supabase, "passage", passages.length);
    if (usage === "unavailable") return fail(UNAVAILABLE);
    if (usage === "limit") return fail("Votre limite d’indexation du jour est atteinte. Le travail déjà fait est conservé : reprenez demain.");
  }

  try {
    const vectors = passages.length ? await embedTexts(passages.map((passage) => passage.content), "RETRIEVAL_DOCUMENT") : [];
    // Le fichier a pu être remplacé pendant le calcul : ne pas associer ces vecteurs au nouveau texte.
    const { data: latest, error: latestError } = await supabase.from("resources").select("storage_path").eq("id", id).maybeSingle();
    if (latestError) throw latestError;
    if (latest?.storage_path !== resource.storage_path) return failure(CHANGED);
    const { data: remaining, error: saveError } = await admin.rpc("save_passage_embeddings", {
      target_resource: id,
      // La base refuse ces vecteurs si le fichier est remplacé juste après la vérification ci-dessus.
      expected_path: resource.storage_path,
      embeddings: passages.map((passage, index) => ({ position: passage.position, embedding: vectors[index] })),
    });
    if (saveError) throw saveError;
    return { ok: true, remaining: remaining as number };
  } catch (caught) {
    if (caught instanceof GeminiError) return fail(caught.message);
    console.error("Indexation du document impossible", caught);
    return fail("L’indexation n’a pas abouti. Réessayez dans un instant.");
  }
}

export async function renameResource(id: string, requestedName: string): Promise<ActionResult> {
  const supabase = await requireAuthenticatedClient("/ressources");
  if (!isResourceId(id)) return failure(NOT_FOUND);

  const { data: resource, error } = await supabase.from("resources").select("name").eq("id", id).maybeSingle();
  if (error) return failure(UNAVAILABLE);
  if (!resource) return failure(NOT_FOUND);

  const result = buildResourceName(requestedName, resource.name);
  if ("error" in result) return failure(result.error);

  const { data: renamed, error: updateError } = await supabase.from("resources").update({ name: result.name }).eq("id", id).select("id").maybeSingle();
  if (updateError) return failure("Le nom n’a pas pu être modifié. Réessayez dans un instant.");
  return renamed ? { ok: true } : failure(NOT_FOUND);
}

export async function removeResource(id: string): Promise<ActionResult> {
  const supabase = await requireAuthenticatedClient("/ressources");
  if (!isResourceId(id)) return failure(NOT_FOUND);

  const { data: resource, error } = await supabase.from("resources").select("storage_path").eq("id", id).maybeSingle();
  if (error) return failure(UNAVAILABLE);
  if (!resource) return { ok: true };

  // Le fichier d'abord : si la suite échoue, la ligne reste visible et le retrait peut être relancé.
  const { error: fileError } = await supabase.storage.from(RESOURCE_BUCKET).remove([resource.storage_path]);
  if (fileError) return failure("Le document n’a pas pu être retiré. Réessayez dans un instant.");

  const { error: deleteError } = await supabase.from("resources").delete().eq("id", id);
  return deleteError ? failure("Le retrait n’est pas terminé. Réessayez dans un instant.") : { ok: true };
}
