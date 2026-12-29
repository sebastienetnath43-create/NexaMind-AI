"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function WorkspaceError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  // Le même identifiant figure dans les journaux du serveur, avec le détail technique.
  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;

  return <section className="state-card" role="alert">
    <h1>Cette page n’a pas pu s’afficher</h1>
    <p>Vos documents et vos recherches ne sont pas modifiés. Réessayez dans un instant.</p>
    <div className="state-actions">
      <button className="button button-primary" type="button" onClick={() => retry()}>Réessayer</button>
      <Link className="button button-secondary" href="/espace">Retour à l’accueil</Link>
    </div>
    {digest && <p className="muted-note">Identifiant de suivi : {digest}</p>}
  </section>;
}
