/**
 * Vrai si l'adresse contient encore un lien de récupération refusé. À lire après getSession() :
 * la bibliothèque Supabase retire le code de l'adresse seulement quand elle l'a accepté. Sinon,
 * elle garde la session déjà ouverte, qui peut être celle d'un autre compte.
 */
export function hasRejectedRecoveryLink(search: string, hash: string) {
  const query = new URLSearchParams(search);
  const fragment = new URLSearchParams(hash.replace(/^#/, ""));
  return ["error", "code", "access_token"].some((name) => query.has(name) || fragment.has(name));
}
