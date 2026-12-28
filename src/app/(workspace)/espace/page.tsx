import Link from "next/link";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { getResourceStatus, getResourceType } from "@/lib/resources";

export default async function WorkspaceHome() {
  const supabase = await requireAuthenticatedClient("/espace");
  const { data: resources, error } = await supabase
    .from("resources")
    .select("id,name,status,created_at")
    .order("created_at", { ascending: false })
    .limit(5);

  return <>
    <p className="eyebrow">Votre espace de travail</p>
    <h1>Bienvenue dans votre espace</h1>
    <p className="workspace-lead">Retrouvez rapidement les ressources partagées de votre équipe.</p>
    <section className="workspace-hero">
      <div className="hero-symbol" aria-hidden="true">⌕</div>
      <div><h2>Que souhaitez-vous savoir ?</h2><p>La recherche et l’assistant seront disponibles lorsque les ressources auront été préparées.</p></div>
      <Link className="button button-primary" href="/ressources">Parcourir les ressources</Link>
    </section>
    <div className="workspace-columns">
      <section className="workspace-panel">
        <div className="panel-heading"><h2>Ressources récentes</h2><Link href="/ressources">Toutes les ressources →</Link></div>
        {error ? <div className="empty-panel"><p role="alert">Les ressources récentes ne sont pas disponibles pour le moment.</p><Link className="button button-secondary" href="/ressources">Ouvrir les ressources</Link></div>
          : resources?.length ? <div className="dashboard-resource-list">{resources.map((resource) => <Link className="dashboard-resource-row" href={`/ressources/${resource.id}`} key={resource.id}>
            <span className="resource-file-icon">{resource.name.split(".").pop()?.toUpperCase()}</span>
            <span className="resource-name"><strong>{resource.name}</strong><small>{getResourceType(resource.name)} · {new Date(resource.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</small></span>
            <span className={`resource-status status-${resource.status}`}>{getResourceStatus(resource.status)}</span>
          </Link>)}</div>
          : <div className="empty-panel"><span className="empty-icon">▤</span><p>Les documents ajoutés à l’espace commun apparaîtront ici.</p><Link className="button button-secondary" href="/ressources">Ajouter un document</Link></div>}
      </section>
      <section className="workspace-panel">
        <div className="panel-heading"><h2>Conversations récentes</h2></div>
        <div className="empty-panel"><span className="empty-icon chat-icon">✧</span><p>Vos conversations apparaîtront ici après votre première question.</p><span className="muted-note">L’assistant arrive dans une prochaine étape.</span></div>
      </section>
    </div>
  </>;
}
