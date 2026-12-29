import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv, hasSupabaseEnv } from "@/lib/supabase/env";
import { timedFetch, withSessionTimeout } from "@/lib/supabase/timed-fetch";

const PROTECTED_PATHS = ["/espace", "/ressources", "/recherche", "/assistant", "/historique"];

function isProtectedPath(pathname: string) {
  return PROTECTED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export async function updateSession(request: NextRequest) {
  // La page de connexion n'utilise pas la session : la vérifier ferait attendre deux fois en cas de panne.
  if (!hasSupabaseEnv() || request.nextUrl.pathname === "/connexion") {
    return NextResponse.next({ request });
  }

  const { url, publishableKey } = getSupabaseEnv();
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    global: { fetch: timedFetch },
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([name, value]) =>
          supabaseResponse.headers.set(name, value),
        );
      },
    },
  });

  // Une session impossible à vérifier est traitée comme absente.
  const { data } = await withSessionTimeout(supabase.auth.getClaims()).catch(() => ({ data: null }));

  // Redirige avant l'envoi de la page ; chaque page interne revérifie la session.
  // Une action serveur n'est pas redirigée ici : le navigateur ne saurait pas lire la réponse.
  // Elle revérifie la session et renvoie elle-même vers la connexion.
  const { pathname, search } = request.nextUrl;
  const isServerAction = request.method === "POST" && request.headers.has("next-action");
  if (!data?.claims?.sub && isProtectedPath(pathname) && !isServerAction) {
    const loginUrl = new URL("/connexion", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    const redirectResponse = NextResponse.redirect(loginUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  }

  return supabaseResponse;
}
