import { getDisplayName } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

async function readDisplayName() {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    return getDisplayName(data?.claims);
  } catch {
    // Le menu reste utilisable ; chaque page vérifie elle-même la session.
    return null;
  }
}

/** Nom affiché dans le menu. */
export async function ProfileName() {
  return await readDisplayName() ?? "Mon espace";
}
