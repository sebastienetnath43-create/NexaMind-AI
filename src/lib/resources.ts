export type ResourceStatus = "processing" | "ready" | "failed";

export type Resource = {
  id: string;
  name: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  status: ResourceStatus;
  content: string | null;
  created_at: string;
};

export const MAX_RESOURCE_SIZE = 10 * 1024 * 1024;
export const RESOURCE_BUCKET = "resources";

export function getResourceType(name: string) {
  const extension = name.split(".").pop()?.toLowerCase();
  if (extension === "pdf") return "PDF texte";
  if (extension === "md") return "Markdown";
  return "Texte brut";
}

export function getResourceStatus(status: ResourceStatus) {
  if (status === "ready") return "Prêt";
  if (status === "failed") return "Échec";
  return "En cours";
}

export function isAcceptedResource(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  return ["txt", "md", "pdf"].includes(extension ?? "") && file.size > 0 && file.size <= MAX_RESOURCE_SIZE;
}

export async function getResourceValidationError(file: File): Promise<string | null> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (!["txt", "md", "pdf"].includes(extension ?? "")) {
    return "Ce format n’est pas pris en charge. Choisissez un fichier TXT, Markdown ou PDF texte.";
  }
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
