import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSafeInternalPath } from "@/lib/safe-path";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { timedFetch, withSessionTimeout } from "@/lib/supabase/timed-fetch";

export async function createClient() {
  const cookieStore = await cookies();
  const { url, publishableKey } = getSupabaseEnv();

  // Supabase lit l'horloge (Date.now) pour vérifier la session : réserver la suite
  // à la requête, car cookies() peut aussi être résolu pendant un prérendu.
  await io();

  return createServerClient(url, publishableKey, {
    global: { fetch: timedFetch },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Components cannot write cookies; src/proxy.ts refreshes sessions.
        }
      },
    },
  });
}

export async function requireAuthenticatedClient(nextPath: string) {
  try {
    const supabase = await createClient();
    const { data, error } = await withSessionTimeout(supabase.auth.getClaims());
    if (!error && data?.claims?.sub) return supabase;
  } catch {
    // Fail closed when the session cannot be verified.
  }

  redirect(`/connexion?next=${encodeURIComponent(getSafeInternalPath(nextPath))}`);
}
