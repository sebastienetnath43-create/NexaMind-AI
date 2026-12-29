"use server";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DEMO_FILES } from "@/lib/demo";
import { getResourceMimeType, RESOURCE_BUCKET, splitResourceName } from "@/lib/resources";
import { requireAuthenticatedClient } from "@/lib/supabase/server";

export type DemoResult = { ok: true; id: string } | { ok: false; error: string };

const UNAVAILABLE = "La démonstration n’a pas pu être chargée entièrement. Réessayez dans un instant.";

/** Ajoute un document fictif à l'espace du compte, ou renvoie celui qui porte déjà ce nom. Il reste à préparer. */
export async function addDemoDocument(name: string): Promise<DemoResult> {
  const supabase = await requireAuthenticatedClient("/ressources");
  // Seuls ces fichiers peuvent être lus sur le serveur.
  const file = DEMO_FILES.find((candidate) => candidate === name);
  if (!file) return { ok: false, error: UNAVAILABLE };

  try {
    const { data: existing, error: existingError } = await supabase.from("resources").select("id").eq("name", file).order("created_at").limit(1).maybeSingle();
    if (existingError) throw existingError;
    if (existing) return { ok: true, id: existing.id };

    const bytes = await readFile(join(process.cwd(), "docs", "jeu-demo", "corpus", file));
    const { data: space, error: spaceError } = await supabase.from("spaces").select("id").single();
    if (spaceError) throw spaceError;

    const path = `${space.id}/${crypto.randomUUID()}${splitResourceName(file).extension}`;
    const mimeType = getResourceMimeType(file);
    const files = supabase.storage.from(RESOURCE_BUCKET);
    const { error: uploadError } = await files.upload(path, bytes, { contentType: mimeType, upsert: false });
    if (uploadError) throw uploadError;
    const { data: resource, error: insertError } = await supabase.from("resources")
      .insert({ name: file, storage_path: path, mime_type: mimeType, size_bytes: bytes.length }).select("id").single();
    if (insertError) {
      // Sans code, la réponse s'est perdue : le document est peut-être enregistré, son fichier est gardé.
      if (insertError.code) await files.remove([path]);
      throw insertError;
    }
    return { ok: true, id: resource.id };
  } catch (caught) {
    console.error("Document de démonstration non ajouté", file, caught);
    return { ok: false, error: UNAVAILABLE };
  }
}
