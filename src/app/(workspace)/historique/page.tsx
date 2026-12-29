import Link from "next/link";
import { getHistoryDay, mergeHistory } from "@/lib/history";
import { requireAuthenticatedClient } from "@/lib/supabase/server";

const HISTORY_LIMIT = 50;

export default async function HistoryPage() {
  const supabase = await requireAuthenticatedClient("/historique");
  const [conversations, searches] = await Promise.all([
    supabase.from("conversations").select("id,title,updated_at,messages(position)").order("updated_at", { ascending: false }).limit(HISTORY_LIMIT),
    supabase.from("searches").select("id,query,created_at,search_results(position)").order("created_at", { ascending: false }).limit(HISTORY_LIMIT),
  ]);
  const error = conversations.error ?? searches.error;
  const days = Map.groupBy(mergeHistory(conversations.data ?? [], searches.data ?? []), (entry) => getHistoryDay(entry.date));

  return <>
    <p className="eyebrow">Votre espace privé</p>
    <h1>Votre historique</h1>
    <p className="workspace-lead">Retrouvez vos conversations et vos recherches, même après une nouvelle visite. Elles ne sont visibles que par vous.</p>
    {error ? <div className="state-card"><p role="alert">Votre historique n’a pas pu être chargé.</p><a className="button button-secondary" href="/historique">Réessayer</a></div>
      : days.size === 0 ? <div className="state-card"><span className="empty-icon" aria-hidden="true">◷</span><h2>Votre historique est vide</h2><p>Vos conversations et vos recherches apparaîtront ici après la première.</p><div className="state-actions"><Link className="button button-primary" href="/assistant">Poser une question</Link><Link className="button button-secondary" href="/recherche">Faire une recherche</Link></div></div>
      : <>
        {[...days].map(([day, entries]) => <section className="history-day" key={day} aria-label={day}>
          <h2>{day}</h2>
          <ul className="history-list">{entries.map((entry) => <li key={entry.href}><Link href={entry.href}>
            <span className={entry.kind === "conversation" ? "resource-file-icon chat-icon" : "resource-file-icon"} aria-hidden="true">{entry.kind === "conversation" ? "✧" : "⌕"}</span>
            <span className="resource-name"><strong>{entry.title}</strong><small>{entry.detail}</small></span>
            <span className="history-open">{entry.kind === "conversation" ? "Reprendre →" : "Voir →"}</span>
          </Link></li>)}</ul>
        </section>)}
        {(conversations.data?.length === HISTORY_LIMIT || searches.data?.length === HISTORY_LIMIT) && <p className="muted-note">L’historique affiche au plus vos {HISTORY_LIMIT} dernières conversations et vos {HISTORY_LIMIT} dernières recherches.</p>}
      </>}
  </>;
}
