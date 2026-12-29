import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { getResourceMimeType, RESOURCE_BUCKET } from "@/lib/resources";

/** Envoie un fichier dans le dossier privé du compte. Renvoie null si la session a expiré. */
export async function uploadFile(file: File) {
  const supabase = createClient();
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (isAuthRetryableFetchError(sessionError)) throw sessionError;
  if (!session) return null;

  // La base ne renvoie que l'espace du compte connecté.
  const { data: space, error: spaceError } = await supabase.from("spaces").select("id").single();
  if (spaceError) throw spaceError;
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "txt";
  const mimeType = getResourceMimeType(file.name);
  const path = `${space.id}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(RESOURCE_BUCKET).upload(path, file, { contentType: mimeType, upsert: false });
  if (error) throw error;
  return { supabase, path, mimeType };
}
