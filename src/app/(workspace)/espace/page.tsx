import Link from "next/link";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { SearchForm } from "../recherche/search-form";
import { ResourceStatusBadge } from "../ressources/resource-status";
import { getDisplayName } from "@/lib/profile";
import { getResourceType, type ResourceSummary } from "@/lib/resources";
import { formatSearchDate, getResultCount } from "@/lib/search";

export default async function WorkspaceHome() {
  const supabase = await requireAuthenticatedClient("/espace");
  const [{ data: session }, { data, error }, { data: searches, error: searchesError }, { data: conversations, error: conversationsError }] = await Promise.all([
    supabase.auth.getClaims(),
    supabase.from("resources").select("id,name,status,indexed,index_failed,created_at").order("created_at", { ascending: false }).limit(5),
    supabase.from("searches").select("id,query,created_at,search_results(position)").order("created_at", { ascending: false }).limit(3),
    supabase.from("conversations").select("id,title,updated_at").order("updated_at", { ascending: false }).limit(3),
  ]);
  const name = getDisplayName(session?.claims);
  const resources = (data ?? []) as ResourceSummary[];

  return <>
    <p className="eyebrow">Votre espace de travail</p>
    <h1>{name ? `Bonjour ${name}` : "Bienvenue dans votre espace"}</h1>
    <p className="workspace-lead">Retrouvez rapidement les documents de votre espace privé.</p>
    <section className="workspace-hero">
      <SearchForm label="Que souhaitez-vous retrouver ?" />
    </section>
    <div className="workspace-shortcut">
      <Link className="button button-secondary" href="/assistant">Demander à l’assistant</Link>
      <Link className="button button-secondary" href="/ressources">Ajouter un document</Link>
      <span className="muted-note">TXT, Markdown ou PDF texte</span>
    </div>
    <div className="workspace-columns">
      <section className="workspace-panel">
        <div className="panel-heading"><h2>Ressources récentes</h2><Link href="/ressources">Toutes les ressources →</Link></div>
        {error ? <div className="empty-panel"><p role="alert">Les ressources récentes ne sont pas disponibles pour le moment.</p><Link className="button button-secondary" href="/ressources">Ouvrir les ressources</Link></div>
          : resources.length ? <div className="dashboard-resource-list">{resources.map((resource) => <Link className="dashboard-resource-row" href={`/ressources/${resource.id}`} key={resource.id}>
            <span className="resource-file-icon">{resource.name.split(".").pop()?.toUpperCase()}</span>
            <span className="resource-name"><strong>{resource.name}</strong><small>{getResourceType(resource.name)} · {new Date(resource.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" })}</small></span>
            <ResourceStatusBadge resource={resource} />
          </Link>)}</div>
          : <div className="empty-panel"><span className="empty-icon">▤</span><p>Les documents ajoutés à votre espace apparaîtront ici.</p></div>}
      </section>
      <div className="workspace-stack">
        <section className="workspace-panel">
          <div className="panel-heading"><h2>Recherches récentes</h2><Link href="/historique">Tout l’historique →</Link></div>
          {searchesError ? <div className="empty-panel"><p role="alert">Vos recherches récentes ne sont pas disponibles pour le moment.</p><Link className="button button-secondary" href="/historique">Ouvrir l’historique</Link></div>
            : searches.length ? <div className="dashboard-resource-list">{searches.map((search) => <Link className="dashboard-resource-row" href={`/recherche/${search.id}`} key={search.id}>
              <span className="resource-file-icon" aria-hidden="true">⌕</span>
              <span className="resource-name"><strong>{search.query}</strong><small>{formatSearchDate(search.created_at)} · {getResultCount(search.search_results.length)}</small></span>
              <span className="history-open">Voir →</span>
            </Link>)}</div>
            : <div className="empty-panel"><span className="empty-icon" aria-hidden="true">⌕</span><p>Vos recherches apparaîtront ici après la première.</p></div>}
        </section>
        <section className="workspace-panel">
          <div className="panel-heading"><h2>Conversations récentes</h2><Link href="/assistant">Poser une question →</Link></div>
          {conversationsError ? <div className="empty-panel"><p role="alert">Vos conversations récentes ne sont pas disponibles pour le moment.</p></div>
            : conversations.length ? <div className="dashboard-resource-list">{conversations.map((conversation) => <Link className="dashboard-resource-row" href={`/assistant/${conversation.id}`} key={conversation.id}>
              <span className="resource-file-icon chat-icon" aria-hidden="true">✧</span>
              <span className="resource-name"><strong>{conversation.title}</strong><small>{formatSearchDate(conversation.updated_at)}</small></span>
              <span className="history-open">Voir →</span>
            </Link>)}</div>
            : <div className="empty-panel"><span className="empty-icon chat-icon" aria-hidden="true">✧</span><p>Vos conversations apparaîtront ici après votre première question.</p></div>}
        </section>
      </div>
    </div>
  </>;
}
