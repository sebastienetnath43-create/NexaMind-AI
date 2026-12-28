import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { Resource, getResourceStatus, getResourceType } from "@/lib/resources";

export default async function ResourceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await requireAuthenticatedClient(`/ressources/${encodeURIComponent(id)}`);
  const { data, error } = await supabase.from("resources").select("id,name,storage_path,mime_type,size_bytes,status,content,created_at").eq("id", id).maybeSingle();
  if (error) return <section className="state-card"><p role="alert">Le document n’a pas pu être chargé.</p><Link className="button button-secondary" href="/ressources">Retour aux ressources</Link></section>;
  if (!data) notFound();
  const resource = data as Resource;
  return <>
    <Link className="back-link" href="/ressources">← Toutes les ressources</Link>
    <header className="resource-detail-head"><div><span className="resource-type-tag">{getResourceType(resource.name)}</span><h1>{resource.name}</h1><p className="resource-detail-meta">Ajouté le {new Date(resource.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })} · État : {getResourceStatus(resource.status)}</p></div></header>
    <article className="resource-content">
      {resource.status === "ready" && resource.content ? <><h2>Contenu du document</h2><pre>{resource.content}</pre></> : <><span className={`resource-status status-${resource.status}`}>{getResourceStatus(resource.status)}</span><h2>{resource.status === "failed" ? "La préparation du document a échoué" : "La préparation du document est en attente"}</h2><p>{resource.status === "failed" ? "Ce document n’est pas disponible pour la recherche. Une reprise pourra être proposée avec le pipeline de préparation." : "Le pipeline de préparation de la séquence 9 n’est pas encore actif. Le contenu n’est donc pas disponible pour la recherche."}</p></>}
    </article>
  </>;
}
