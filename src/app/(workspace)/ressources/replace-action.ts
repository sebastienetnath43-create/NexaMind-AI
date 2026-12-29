"use server";

import { DocumentTextError, extractDocumentText } from "@/lib/document-text";
import { buildReplacedName, getResourceMimeType, getUploadExtension, isResourceId, RESOURCE_BUCKET } from "@/lib/resources";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import type { ActionResult } from "./actions";

const NOT_FOUND = "Cette ressource n’existe plus. Revenez à la liste.";
const UNAVAILABLE = "Le service n’a pas répondu. L’ancienne version est conservée : réessayez dans un instant.";

/**
 * Remplace le fichier d'un document par celui que le navigateur vient d'envoyer à l'adresse « path ».
 * L'ancienne version n'est touchée qu'une fois le nouveau texte lu et enregistré.
 */
export async function replaceResourceFile(id: string, path: string): Promise<ActionResult> {
  const supabase = await requireAuthenticatedClient("/ressources");
  if (!isResourceId(id)) return { ok: false, error: NOT_FOUND };

  // Lus avec les droits de la personne : un autre compte ne trouve ni ce document ni cet espace.
  const [space, current, used] = await Promise.all([
    supabase.from("spaces").select("id").single(),
    supabase.from("resources").select("name,storage_path").eq("id", id).maybeSingle(),
    supabase.from("resources").select("id").eq("storage_path", path).maybeSingle(),
  ]);
  if (space.error || current.error || used.error) return { ok: false, error: UNAVAILABLE };
  const extension = getUploadExtension(path, space.data.id);
  // Le fichier d'un document existant ne doit être ni partagé ni supprimé par la suite.
  if (!extension || used.data) return { ok: false, error: "Ce fichier ne peut pas être utilisé. Choisissez-le de nouveau." };

  const files = supabase.storage.from(RESOURCE_BUCKET);
  async function discard(error: string): Promise<ActionResult> {
    const { error: removeError } = await files.remove([path]);
    if (removeError) console.error("Fichier refusé non supprimé", path, removeError);
    return { ok: false, error };
  }

  if (!current.data) return discard(NOT_FOUND);
  const { name, storage_path: previousPath } = current.data;
  const renamed = buildReplacedName(name, extension);
  if ("error" in renamed) return discard(renamed.error);

  const admin = createAdminClient();
  if (!admin) {
    console.error("SUPABASE_SECRET_KEY est absente : la mise à jour des documents est impossible.");
    return discard("La préparation des documents n’est pas encore configurée sur le serveur.");
  }

  let content: string;
  let size: number;
  try {
    const { data: file, error } = await files.download(path);
    if (error) throw error;
    size = file.size;
    content = await extractDocumentText(renamed.name, new Uint8Array(await file.arrayBuffer()));
  } catch (caught) {
    if (caught instanceof DocumentTextError) return discard(`${caught.message} L’ancienne version est conservée.`);
    console.error("Lecture de la nouvelle version impossible", caught);
    return discard(UNAVAILABLE);
  }

  // La base recrée les passages quand le texte change. Le filtre sur l'ancien fichier écarte
  // une modification faite entre-temps dans un autre onglet.
  const { data: saved, error: saveError } = await admin.from("resources").update({
    ...(renamed.name === name ? {} : { name: renamed.name }),
    storage_path: path, mime_type: getResourceMimeType(renamed.name), size_bytes: size,
    status: "ready", content, updated_at: new Date().toISOString(),
  }).eq("id", id).eq("storage_path", previousPath).select("id").maybeSingle();
  if (saveError) {
    console.error("Enregistrement de la nouvelle version impossible", path, saveError);
    // Sans code, la réponse s'est perdue : le nouveau fichier est peut-être déjà celui du document.
    return saveError.code ? discard(UNAVAILABLE) : { ok: false, error: "La mise à jour n’a pas été confirmée. Rechargez la page pour vérifier le document." };
  }
  if (!saved) return discard("Ce document a été modifié ou retiré entre-temps. Rechargez la page.");

  // Droits du serveur : le chemin d'un ancien fichier commun n'est plus rattaché à l'espace.
  const { error: oldFileError } = await admin.storage.from(RESOURCE_BUCKET).remove([previousPath]);
  if (oldFileError) console.error("Ancienne version non supprimée", previousPath, oldFileError);
  return { ok: true };
}
