/** Plus long que la limite de Supabase pour une requête SQL (8 s) : une requête lente n'est pas coupée. */
const REQUEST_TIMEOUT = 10_000;
/** Pour envoyer un fichier, ou pour recevoir le texte complet d'un document : il atteint 10 Mio. */
const FILE_TIMEOUT = 60_000;

/**
 * Coupe une demande à Supabase restée sans réponse. Sans cela, une connexion perdue côté serveur
 * laisse la page sur « Chargement… » pendant plusieurs minutes.
 * L'erreur est un « AbortError » : Supabase ne relance pas la demande et la signale sans code,
 * comme une réponse perdue.
 */
function createTimedFetch(getTimeout: (path: string) => number): typeof fetch {
  return async (input, init) => {
    const controller = new AbortController();
    const url = new URL(input instanceof Request ? input.url : input);
    const abortAfter = (delay: number) => {
      const timer = setTimeout(() => controller.abort(), delay);
      if (typeof timer === "object") timer.unref();
      return timer;
    };
    const waiting = abortAfter(getTimeout(url.pathname));
    const signal = init?.signal ? AbortSignal.any([init.signal, controller.signal]) : controller.signal;
    const response = await fetch(input, { ...init, signal });
    // Le texte a commencé à arriver : lui laisser le temps. Les autres réponses gardent leur délai total.
    if (isDocumentText(url)) {
      clearTimeout(waiting);
      abortAfter(FILE_TIMEOUT);
    }
    return response;
  };
}

/** Lecture du texte complet d'un document, dans le détail ou pour un résumé. */
function isDocumentText({ pathname, searchParams }: URL) {
  return pathname === "/rest/v1/resources" && (searchParams.get("select") ?? "").split(",").includes("content");
}

export const timedFetch = createTimedFetch((path) => path.startsWith("/storage/") ? FILE_TIMEOUT : REQUEST_TIMEOUT);

/** Client privilégié : il enregistre le texte complet des documents. */
export const timedAdminFetch = createTimedFetch(() => FILE_TIMEOUT);

/**
 * Limite la vérification de la session à 10 secondes en tout. Pour renouveler une session,
 * Supabase relance de lui-même les demandes sans réponse pendant 30 secondes.
 */
export async function withSessionTimeout<T>(check: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("La vérification de la session n'a pas abouti.")), REQUEST_TIMEOUT);
  });
  try {
    return await Promise.race([check, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
