import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { getResourceType, isResourceId } from "@/lib/resources";
import { formatSearchDate, getResultCount, MAX_SEARCH_RESULTS, splitExcerpt, type SearchResult } from "@/lib/search";
import { SearchForm } from "../search-form";

export default async function SearchResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await requireAuthenticatedClient(`/recherche/${encodeURIComponent(id)}`);
  if (!isResourceId(id)) notFound();
  const { data: search, error } = await supabase.from("searches")
    .select("query,created_at,used_meaning,search_results(position,resource_id,resource_name,excerpt,by_meaning)")
    .eq("id", id).order("position", { referencedTable: "search_results" }).maybeSingle();
  if (error) return <section className="state-card"><p role="alert">Les résultats n’ont pas pu être chargés.</p><a className="button button-secondary" href={`/recherche/${id}`}>Réessayer</a></section>;
  if (!search) notFound();
  const results = search.search_results as SearchResult[];

  return <>
    <p className="eyebrow">Votre espace privé</p>
    <h1>Recherche dans vos ressources</h1>
    <p className="workspace-lead">Résultats du {formatSearchDate(search.created_at)}. Relancez la recherche pour tenir compte de vos derniers documents.</p>
    <SearchForm key={id} initialQuery={search.query} />
    <p className="search-links"><Link href={`/assistant?question=${encodeURIComponent(search.query)}`}>Poser cette question à l’assistant →</Link></p>
    <section className="search-results" aria-labelledby="results-title">
      <h2 id="results-title">{getResultCount(results.length)} pour « {search.query} »</h2>
      {!search.used_meaning && <p className="muted-note">Cette recherche a porté sur les mots seulement : la recherche par le sens était indisponible, ou votre limite du jour était atteinte. Vous pourrez la relancer plus tard.</p>}
      {results.length === MAX_SEARCH_RESULTS && <p className="muted-note">Seuls les {MAX_SEARCH_RESULTS} documents les plus pertinents sont affichés. Ajoutez un mot pour préciser.</p>}
      {results.length === 0 ? <div className="state-card"><span className="empty-icon" aria-hidden="true">⌕</span><h3>Aucun passage pertinent trouvé</h3><p>Reformulez avec d’autres mots, ou ajoutez un document qui en parle.</p><Link className="button button-secondary" href="/ressources">Ajouter un document</Link></div>
        : results.map((result) => <article className="search-result" key={result.position}>
          <h3>{result.resource_id ? <Link href={`/ressources/${result.resource_id}`}>{result.resource_name}</Link> : result.resource_name}</h3>
          {result.excerpt && <p>{splitExcerpt(result.excerpt).map((part, index) => part.match ? <mark key={index}>{part.text}</mark> : part.text)}{/[.!?…]$/.test(result.excerpt) ? "" : "…"}</p>}
          <div className="search-result-foot"><span>{getResourceType(result.resource_name)}{result.by_meaning && " · Trouvé par le sens"}</span>
            {result.resource_id ? <Link href={`/ressources/${result.resource_id}`} aria-label={`Ouvrir ${result.resource_name}`}>Ouvrir →</Link> : <span className="resource-status status-failed">Document retiré, indisponible</span>}</div>
        </article>)}
    </section>
  </>;
}
