export type Folder = { id: string; name: string };

/** Valeur de « ?dossier= » pour les documents qui ne sont dans aucun dossier. */
export const NO_FOLDER = "aucun";
export const MAX_FOLDER_NAME = 80;

export function buildFolderName(requested: string): { name: string } | { error: string } {
  const name = requested.trim().replace(/\s+/g, " ");
  if (!name) return { error: "Saisissez un nom pour ce dossier." };
  if (/[\u0000-\u001f\u007f]/.test(name)) return { error: "Ce nom contient des caractères non autorisés." };
  if (Array.from(name).length > MAX_FOLDER_NAME) return { error: `Ce nom est trop long. Limitez-le à ${MAX_FOLDER_NAME} caractères.` };
  return { name };
}

/** Documents à afficher pour la valeur de « ?dossier= ». Sans valeur, tous les documents. */
export function selectFolder<T extends { folder_id: string | null }>(requested: string | undefined, folders: Folder[], resources: T[]) {
  if (!requested) return { found: true, folder: null, resources };
  if (requested === NO_FOLDER) return { found: true, folder: null, resources: resources.filter((resource) => !resource.folder_id) };
  const folder = folders.find((candidate) => candidate.id === requested) ?? null;
  return { found: folder !== null, folder, resources: folder ? resources.filter((resource) => resource.folder_id === folder.id) : [] };
}
