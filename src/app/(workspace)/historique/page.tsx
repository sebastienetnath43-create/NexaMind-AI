import Link from "next/link";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { formatSearchDate, getResultCount } from "@/lib/search";

const HISTORY_LIMIT = 50;

export default async function HistoryPage() {
  const supabase = await requireAuthenticatedClient("/historique");
  const { data: searches, error } = await supabase.from("searches")
    .select("id,query,created_at,search_results(position)")
    .order("created_at", { ascending: false }).limit(HISTORY_LIMIT);

  return <>
    <p className="eyebrow">Votre espace privé</p>
    <h1>Votre historique</h1>
    <p className="workspace-lead">Retrouvez vos recherches, même après une nouvelle visite. Elles ne sont visibles que par vous.</p>
    {error ? <div className="state-card"><p role="alert">Votre historique n’a pas pu être chargé.</p><a className="button button-secondary" href="/historique">Réessayer</a></div>
      : searches.length === 0 ? <div className="state-card"><span className="empty-icon" aria-hidden="true">◷</span><h2>Aucune recherche pour le moment</h2><p>Vos recherches apparaîtront ici après la première.</p><Link className="button button-primary" href="/recherche">Faire une recherche</Link></div>
      : <>
        <ul className="history-list">{searches.map((search) => <li key={search.id}><Link href={`/recherche/${search.id}`}>
          <span className="resource-file-icon" aria-hidden="true">⌕</span>
          <span className="resource-name"><strong>{search.query}</strong><small>{formatSearchDate(search.created_at)} · {getResultCount(search.search_results.length)}</small></span>
          <span className="history-open">Voir →</span>
        </Link></li>)}</ul>
        {searches.length === HISTORY_LIMIT && <p className="muted-note">Vos {HISTORY_LIMIT} recherches les plus récentes sont affichées.</p>}
      </>}
  </>;
}
