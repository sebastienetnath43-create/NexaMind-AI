import Link from "next/link";
import { getMissingDemoFiles } from "@/lib/demo";
import { NO_FOLDER, selectFolder, type Folder } from "@/lib/folders";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { type FiledResource, getResourceDate, getResourceType } from "@/lib/resources";
import { DemoLoader } from "./demo-loader";
import { FolderActions, MoveButton, NewFolderButton } from "./folder-controls";
import { ResourceActions } from "./resource-actions";
import { ResourceStatusBadge } from "./resource-status";
import { ResourceUploadForm } from "./upload-form";

function FolderLink({ label, count, value, current }: { label: string; count: number; value?: string; current?: string }) {
  return <Link href={value ? `/ressources?dossier=${value}` : "/ressources"} aria-current={value === current ? "page" : undefined}><span>{label}</span><span>{count}</span></Link>;
}

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<{ dossier?: string | string[] }> }) {
  const { dossier } = await searchParams;
  const requested = (Array.isArray(dossier) ? dossier[0] : dossier) || undefined;
  const supabase = await requireAuthenticatedClient(requested ? `/ressources?dossier=${encodeURIComponent(requested)}` : "/ressources");
  const [resourceQuery, folderQuery] = await Promise.all([
    supabase.from("resources").select("id,name,status,indexed,index_failed,created_at,updated_at,folder_id").order("created_at", { ascending: false }),
    supabase.from("folders").select("id,name").order("name"),
  ]);
  const error = resourceQuery.error ?? folderQuery.error;
  const all = (resourceQuery.data ?? []) as FiledResource[];
  const folders = (folderQuery.data ?? []) as Folder[];
  const { found, folder, resources } = selectFolder(requested, folders, all);
  const count = (id: string | null) => all.filter((resource) => resource.folder_id === id).length;
  const demoFiles = getMissingDemoFiles(all);
  const folderNames = new Map(folders.map(({ id, name }) => [id, name]));

  return <>
    <div className="page-heading"><div><p className="eyebrow">Votre espace privé</p><h1>Vos ressources</h1></div>{!error && <NewFolderButton />}</div>
    <p className="workspace-lead">Les documents de cet espace ne sont visibles que par vous.</p>
    <ResourceUploadForm folder={folder} />
    {!error && !requested && demoFiles.length > 0 && <DemoLoader files={demoFiles} />}
    {error ? <div className="state-card"><p role="alert">La liste des ressources n’a pas pu être chargée.</p><Link className="button button-secondary" href="/ressources">Réessayer</Link></div>
      : <div className="folder-layout">
        <nav className="folder-nav" aria-label="Dossiers">
          <FolderLink label="Tous les documents" count={all.length} current={requested} />
          <FolderLink label="Sans dossier" count={count(null)} value={NO_FOLDER} current={requested} />
          {folders.map(({ id, name }) => <FolderLink key={id} label={name} count={count(id)} value={id} current={requested} />)}
          {folders.length === 0 && <p>Aucun dossier pour l’instant. Utilisez « Nouveau dossier » pour en créer un.</p>}
        </nav>
        <section className="resources-section" aria-labelledby="resources-title">
          <div className="panel-heading"><h2 className="folder-title" id="resources-title">{folder?.name ?? (requested === NO_FOLDER ? "Sans dossier" : found ? "Tous les documents" : "Dossier introuvable")}</h2>{folder ? <FolderActions key={folder.id} folder={folder} count={resources.length} /> : found && <span className="resource-count">{resources.length} ressource{resources.length === 1 ? "" : "s"}</span>}</div>
          {!found ? <div className="state-card"><p>Ce dossier n’existe plus. Ses documents sont dans « Sans dossier ».</p><Link className="button button-secondary" href="/ressources">Voir tous les documents</Link></div>
            : all.length === 0 ? <div className="state-card"><span className="empty-icon">▤</span><h3>Aucun document pour le moment</h3><p>Ajoutez un premier fichier, ou chargez la démonstration pour essayer.</p></div>
            : resources.length === 0 ? <div className="state-card"><span className="empty-icon">▤</span><h3>{folder ? "Ce dossier est vide" : "Tous vos documents sont rangés"}</h3><p>{folder ? "Ajoutez un fichier ci-dessus, ou utilisez « Ranger » sur un document existant." : "Les documents sans dossier apparaîtront ici."}</p></div>
            : <div className="resource-list">{resources.map((resource) => <div className="resource-row" key={resource.id}>
              <span className="resource-file-icon">{resource.name.split(".").pop()?.toUpperCase()}</span>
              <span className="resource-name"><Link href={`/ressources/${resource.id}`}>{resource.name}</Link><small>{getResourceType(resource.name)} · {getResourceDate(resource)}{!requested && resource.folder_id && ` · ${folderNames.get(resource.folder_id)}`}</small></span>
              <ResourceStatusBadge resource={resource} />
              <ResourceActions id={resource.id} name={resource.name}><MoveButton id={resource.id} name={resource.name} folderId={resource.folder_id} folders={folders} /></ResourceActions>
            </div>)}</div>}
        </section>
      </div>}
  </>;
}
