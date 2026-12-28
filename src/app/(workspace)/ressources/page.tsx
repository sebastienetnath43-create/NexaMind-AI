import Link from "next/link";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { Resource, getResourceStatus, getResourceType } from "@/lib/resources";
import { ResourceUploadForm } from "./upload-form";

export default async function ResourcesPage() {
  const supabase = await requireAuthenticatedClient("/ressources");
  const { data, error } = await supabase.from("resources").select("id,name,storage_path,mime_type,size_bytes,status,content,created_at").order("created_at", { ascending: false });
  const resources = (data ?? []) as Resource[];

  return <>
    <div className="page-heading"><div><p className="eyebrow">Espace documentaire partagé</p><h1>Vos ressources</h1></div></div>
    <p className="workspace-lead">Les documents sont partagés avec les personnes connectées à cet espace.</p>
    <ResourceUploadForm />
    <section className="resources-section" aria-labelledby="resources-title">
      <div className="panel-heading"><h2 id="resources-title">Tous les documents</h2>{!error && <span className="resource-count">{resources.length} ressource{resources.length === 1 ? "" : "s"}</span>}</div>
      {error ? <div className="state-card"><p role="alert">La liste des ressources n’a pas pu être chargée.</p><Link className="button button-secondary" href="/ressources">Réessayer</Link></div>
        : resources.length === 0 ? <div className="state-card"><span className="empty-icon">▤</span><h3>Aucun document pour le moment</h3><p>Ajoutez un premier fichier pour le rendre disponible dans l’espace commun.</p></div>
        : <div className="resource-list">{resources.map((resource) => <Link className="resource-row" href={`/ressources/${resource.id}`} key={resource.id}>
          <span className="resource-file-icon">{resource.name.split(".").pop()?.toUpperCase()}</span>
          <span className="resource-name"><strong>{resource.name}</strong><small>Ajouté le {new Date(resource.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</small></span>
          <span className="resource-kind">{getResourceType(resource.name)}</span>
          <span className={`resource-status status-${resource.status}`}>{getResourceStatus(resource.status)}</span>
        </Link>)}</div>}
    </section>
  </>;
}
