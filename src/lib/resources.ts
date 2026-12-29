export type ResourceStatus = "processing" | "ready" | "failed";

/** Colonnes affichées dans les listes ; le contenu n'est chargé que dans le détail. */
export type ResourceSummary = {
  id: string;
  name: string;
  status: ResourceStatus;
  /** Vrai quand la recherche par le sens est prête pour ce document. */
  indexed: boolean;
  /** Vrai quand la dernière indexation s'est arrêtée sur une erreur. */
  index_failed: boolean;
  created_at: string;
};

/** Ligne de la liste des ressources, avec son dossier. */
export type FiledResource = ResourceSummary & { folder_id: string | null; /** Date du dernier remplacement du fichier. */ updated_at: string | null };

export type Resource = FiledResource & { content: string | null };

export const MAX_RESOURCE_SIZE = 10 * 1024 * 1024;
export const RESOURCE_BUCKET = "resources";
/** Formats proposés par la fenêtre de choix de fichier. */
export const RESOURCE_ACCEPT = ".txt,.md,.pdf,text/plain,text/markdown,application/pdf";

export function getResourceType(name: string) {
  const extension = name.split(".").pop()?.toLowerCase();
  if (extension === "pdf") return "PDF texte";
  if (extension === "md") return "Markdown";
  return "Texte brut";
}

/** Libellé et couleur de l'état. « À indexer » et « Indexation échouée » : trouvable par mots, pas encore par le sens. */
export function getResourceStatus({ status, indexed, index_failed }: Pick<ResourceSummary, "status" | "indexed" | "index_failed">) {
  if (status === "failed") return { label: "Échec", tone: "failed" };
  if (status === "processing") return { label: "En cours", tone: "processing" };
  if (indexed) return { label: "Prêt", tone: "ready" };
  return index_failed ? { label: "Indexation échouée", tone: "failed" } : { label: "À indexer", tone: "processing" };
}

/** Type déduit de l'extension : celui du navigateur varie selon le système, surtout pour Markdown. */
export function getResourceMimeType(name: string) {
  const extension = name.split(".").pop()?.toLowerCase();
  if (extension === "pdf") return "application/pdf";
  return extension === "md" ? "text/markdown" : "text/plain";
}

export function isResourceId(id: string) {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
}

export function splitResourceName(name: string) {
  const dot = name.lastIndexOf(".");
  return dot < 0 ? { base: name, extension: "" } : { base: name.slice(0, dot), extension: name.slice(dot) };
}

/** Valide un nouveau nom en gardant l'extension d'origine, qui décrit le contenu du fichier. */
export function buildResourceName(requested: string, currentName: string): { name: string } | { error: string } {
  const { extension } = splitResourceName(currentName);
  let base = requested.trim();
  if (base.toLowerCase().endsWith(extension.toLowerCase())) base = base.slice(0, base.length - extension.length).trim();
  if (!base) return { error: "Saisissez un nom pour ce document." };
  if (/[\u0000-\u001f\u007f]/.test(base)) return { error: "Ce nom contient des caractères non autorisés." };
  if (Array.from(base + extension).length > 255) return { error: "Ce nom est trop long. Limitez-le à 255 caractères." };
  return { name: base + extension };
}

/** Nom d'un document dont le fichier est remplacé : seule l'extension suit le nouveau format. */
export function buildReplacedName(currentName: string, newExtension: string): { name: string } | { error: string } {
  const { base, extension } = splitResourceName(currentName);
  if (extension.toLowerCase() === newExtension) return { name: currentName };
  return buildResourceName(base, `x${newExtension}`);
}

/** Extension d'un fichier déposé par l'application dans cet espace, ou null si l'adresse est autre. */
export function getUploadExtension(path: string, spaceId: string) {
  const [folder, file, ...rest] = path.split("/");
  if (folder !== spaceId || !file || rest.length) return null;
  const { base, extension } = splitResourceName(file);
  return isResourceId(base) && [".txt", ".md", ".pdf"].includes(extension) ? extension : null;
}

/** « Ajouté le 3 janvier 2027 », ou « Mis à jour le … » quand le fichier a été remplacé. */
export function getResourceDate({ created_at, updated_at }: Pick<FiledResource, "created_at" | "updated_at">) {
  const date = new Date(updated_at ?? created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
  return `${updated_at ? "Mis à jour" : "Ajouté"} le ${date}`;
}

export async function getResourceValidationError(file: File): Promise<string | null> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (!["txt", "md", "pdf"].includes(extension ?? "")) {
    return "Ce format n’est pas pris en charge. Choisissez un fichier TXT, Markdown ou PDF texte.";
  }
  if (Array.from(file.name.trim()).length > 255) return "Le nom du fichier est trop long. Limitez-le à 255 caractères.";
  if (file.size === 0) return "Ce fichier est vide. Choisissez un document lisible.";
  if (file.size > MAX_RESOURCE_SIZE) return "Le fichier dépasse la limite de 10 Mio.";
  if (extension === "pdf") return null;

  try {
    const text = await file.text();
    if (!text.trim() || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)) {
      return "Ce fichier texte est vide ou illisible. Choisissez un fichier TXT ou Markdown lisible.";
    }
  } catch {
    return "Le contenu du fichier ne peut pas être lu. Choisissez un autre document.";
  }

  return null;
}
