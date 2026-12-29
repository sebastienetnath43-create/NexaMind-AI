/** Plus long que la limite de Supabase pour une requête SQL (8 s) : une requête lente n'est pas coupée. */
const REQUEST_TIMEOUT = 10_000;
/** Pour un fichier ou le texte d'un document, jusqu'à 10 Mio. */
const FILE_TIMEOUT = 60_000;

/**
 * Coupe une demande à Supabase restée sans réponse. Sans cela, une connexion perdue côté serveur
 * laisse la page sur « Chargement… » pendant plusieurs minutes.
 * L'erreur est un « AbortError » : Supabase ne relance pas la demande et la signale sans code,
 * comme une réponse perdue.
 */
function createTimedFetch(getTimeout: (path: string) => number): typeof fetch {
  return (input, init) => {
    const controller = new AbortController();
    const { pathname } = new URL(input instanceof Request ? input.url : input);
    // Couvre aussi la lecture de la réponse ; sans effet si elle est terminée.
    const timer = setTimeout(() => controller.abort(), getTimeout(pathname));
    if (typeof timer === "object") timer.unref();
    const signal = init?.signal ? AbortSignal.any([init.signal, controller.signal]) : controller.signal;
    return fetch(input, { ...init, signal });
  };
}

export const timedFetch = createTimedFetch((path) => path.startsWith("/storage/") ? FILE_TIMEOUT : REQUEST_TIMEOUT);

/** Client privilégié : il enregistre le texte complet des documents. */
export const timedAdminFetch = createTimedFetch(() => FILE_TIMEOUT);
