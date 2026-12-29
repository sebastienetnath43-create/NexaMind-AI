"use client";

import { FormEvent, useId, useState, useTransition } from "react";
import { unstable_rethrow, useRouter } from "next/navigation";
import { getQueryError, MAX_QUERY_LENGTH, normalizeQuery } from "@/lib/search";
import { searchResources } from "./actions";

export function SearchForm({ initialQuery = "", label = "Mots à rechercher" }: { initialQuery?: string; label?: string }) {
  const router = useRouter();
  const fieldId = useId();
  const [query, setQuery] = useState(initialQuery);
  const [error, setError] = useState("");
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const queryError = getQueryError(normalizeQuery(query));
    setError(queryError ?? "");
    setFailed(false);
    if (queryError) return;

    startTransition(async () => {
      try {
        const result = await searchResources(query);
        if (result.ok) return router.push(`/recherche/${result.id}`);
        setError(result.error);
      } catch (caught) {
        unstable_rethrow(caught);
        setError("La recherche n’a pas abouti. Vérifiez votre connexion puis réessayez.");
      }
      setFailed(true);
    });
  }

  return <form className="search-form" role="search" onSubmit={submit} noValidate>
    <label htmlFor={fieldId}>{label}</label>
    <div className="search-bar">
      <input id={fieldId} type="search" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={MAX_QUERY_LENGTH}
        placeholder="Exemple : plafond de remboursement d’un repas" autoComplete="off" aria-describedby={`${fieldId}-help`} aria-invalid={error && !failed ? true : undefined} />
      <button className="button button-primary" type="submit" disabled={pending}>{pending ? "Recherche en cours…" : failed ? "Réessayer" : "Rechercher"}</button>
    </div>
    <p className="search-help" id={`${fieldId}-help`} role={pending ? "status" : undefined}>{pending ? "Recherche dans vos ressources…" : "Trouve les documents qui contiennent vos mots ou qui parlent du même sujet. Votre recherche est envoyée à Google Gemini."}</p>
    {error && <p className="form-message form-error" role="alert">{error}</p>}
  </form>;
}
