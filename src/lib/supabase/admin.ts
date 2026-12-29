import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { timedAdminFetch } from "@/lib/supabase/timed-fetch";

/**
 * Client serveur privilégié : il contourne les règles RLS. Vérifier la session
 * avant de l'utiliser. Renvoie null si la clé secrète n'est pas configurée.
 */
export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) return null;

  return createClient(getSupabaseEnv().url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: timedAdminFetch },
  });
}
