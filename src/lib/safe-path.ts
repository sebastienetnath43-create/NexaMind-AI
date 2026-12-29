export const DEFAULT_INTERNAL_PATH = "/espace";

const PLACEHOLDER_ORIGIN = "http://internal.invalid";

/**
 * Renvoie un chemin interne sûr pour une redirection, ou l'accueil protégé.
 * Le chemin est résolu comme le ferait le navigateur (qui ignore par exemple
 * les tabulations), puis contrôlé une fois normalisé.
 */
export function getSafeInternalPath(requested: string | null | undefined): string {
  if (!requested?.startsWith("/")) return DEFAULT_INTERNAL_PATH;

  try {
    const url = new URL(requested, PLACEHOLDER_ORIGIN);
    if (url.origin !== PLACEHOLDER_ORIGIN || url.pathname.startsWith("//")) return DEFAULT_INTERNAL_PATH;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_INTERNAL_PATH;
  }
}
