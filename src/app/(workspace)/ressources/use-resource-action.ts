import { useState } from "react";
import type { ActionResult } from "./actions";

const NETWORK_ERROR = "La demande n’a pas abouti. Vérifiez votre connexion puis réessayez.";

/** Exécute une action serveur en suivant son attente et son erreur. */
export function useResourceAction() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function run(action: () => Promise<ActionResult>, onSuccess: () => void) {
    setError("");
    setPending(true);
    try {
      const result = await action();
      if (result.ok) onSuccess();
      else setError(result.error);
      return result.ok;
    } catch {
      setError(NETWORK_ERROR);
      return false;
    } finally {
      setPending(false);
    }
  }

  return { error, setError, pending, run };
}
