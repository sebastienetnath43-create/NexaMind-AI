import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { Resource, getResourceDate, getResourceStatus, getResourceType, isResourceId } from "@/lib/resources";
import type { Folder } from "@/lib/folders";
import { MoveButton } from "../folder-controls";
import { IndexButton, PrepareButton, ResourceActions } from "../resource-actions";
import { ResourceStatusBadge } from "../resource-status";
import { SummaryCard } from "../summary-card";

export default async function ResourceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await requireAuthenticatedClient(`/ressources/${encodeURIComponent(id)}`);
  if (!isResourceId(id)) notFound();
  const { data, error } = await supabase.from("resources").select("id,name,status,indexed,index_failed,content,created_at,updated_at,folder_id").eq("id", id).maybeSingle();
  if (error) return <section className="state-card"><p role="alert">Le document n’a pas pu être chargé.</p><div className="state-actions"><Link className="button button-primary" href={`/ressources/${id}`}>Réessayer</Link><Link className="button button-secondary" href="/ressources">Retour aux ressources</Link></div></section>;
  if (!data) notFound();
  const resource = data as Resource;
  const [{ count: passages }, { data: folderRows }] = await Promise.all([
    supabase.from("resource_passages").select("position", { count: "exact", head: true }).eq("resource_id", id),
    supabase.from("folders").select("id,name").order("name"),
  ]);
  const folders = folderRows as Folder[] | null;
  const isPdf = resource.name.toLowerCase().endsWith(".pdf");
  const folder = folders?.find((candidate) => candidate.id === resource.folder_id);
  return <>
    <Link className="back-link" href="/ressources">← Toutes les ressources</Link>
    <header className="resource-detail-head"><div><span className="resource-type-tag">{getResourceType(resource.name)}</span><h1>{resource.name}</h1><p className="resource-detail-meta">{getResourceDate(resource)} · État : {getResourceStatus(resource).label}{passages ? ` · ${passages} passage${passages === 1 ? "" : "s"}` : ""}{folder && ` · Dossier : ${folder.name}`}</p></div><ResourceActions id={resource.id} name={resource.name} returnToList>{folders && <MoveButton id={resource.id} name={resource.name} folderId={resource.folder_id} folders={folders} />}</ResourceActions></header>
    {resource.status === "ready" && !resource.indexed && <section className="index-card">
      {resource.index_failed
        ? <div><h2>L’indexation a échoué</h2><p>Ce document reste trouvable par ses mots, mais pas encore par le sens. Le travail déjà fait est conservé : réessayez, ou attendez demain si votre limite du jour est atteinte. Son texte sera envoyé à Google Gemini.</p></div>
        : <div><h2>Activer la recherche par le sens</h2><p>Ce document est déjà trouvable par ses mots. Pour le retrouver aussi avec d’autres mots, son texte sera envoyé à Google Gemini.</p></div>}
      {/* Un fichier remplacé efface l’erreur de l’ancienne version. */}
      <IndexButton key={resource.updated_at} id={resource.id} failed={resource.index_failed} />
    </section>}
    {/* Un fichier remplacé efface le résumé de l’ancienne version. */}
    {resource.status === "ready" && <SummaryCard key={resource.updated_at} id={resource.id} name={resource.name} />}
    <article className="resource-content">
      {isPdf && <div className="original-file">
        <p>NexaMind affiche seulement le texte du PDF : les colonnes, les images et la mise en page ne sont pas conservées.</p>
        {/* Lien simple : un <Link> préparerait l’ouverture du fichier avant le clic. */}
        <a className="button button-secondary" href={`/ressources/${resource.id}/original`} target="_blank" rel="noreferrer" aria-label="Voir le PDF d’origine (nouvel onglet)">Voir le PDF d’origine</a>
      </div>}
      {resource.status === "ready" && resource.content ? <><h2>Contenu du document</h2><pre>{resource.content}</pre></> : <><ResourceStatusBadge resource={resource} /><h2>{resource.status === "failed" ? "La préparation du document a échoué" : "Le document n’est pas encore préparé"}</h2><p>{resource.status === "failed" ? "Son texte n’a pas pu être lu : il n’est pas disponible pour la recherche. Le fichier est peut-être endommagé, protégé ou scanné ; réessayez, ou utilisez « Mettre à jour » pour choisir un autre fichier." : "Son contenu sera consultable et disponible pour la recherche une fois le texte extrait. Si la préparation a été interrompue, lancez-la ici."}</p><PrepareButton id={resource.id} label={resource.status === "failed" ? "Réessayer la préparation" : "Préparer le document"} /></>}
    </article>
  </>;
}
