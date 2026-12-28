import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabaseEnv } from "@/lib/supabase/env";

export async function createClient() {
  const cookieStore = await cookies();
  const { url, publishableKey } = getSupabaseEnv();

  return createServerClient(url, publishableKey, {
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
  const safePath = nextPath.startsWith("/") && !nextPath.startsWith("//") && !nextPath.includes("\\")
    ? nextPath
    : "/espace";

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    if (!error && data?.claims?.sub) return supabase;
  } catch {
    // Fail closed when the session cannot be verified.
  }

  redirect(`/connexion?next=${encodeURIComponent(safePath)}`);
}
