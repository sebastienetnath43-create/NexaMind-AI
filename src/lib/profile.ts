const MAX_NAME_LENGTH = 60;

/** Nom saisi à l'inscription, lu dans la session. Sert à l'affichage seulement, jamais aux droits. */
export function getDisplayName(claims: { user_metadata?: unknown } | null | undefined): string | null {
  const metadata = claims?.user_metadata;
  if (typeof metadata !== "object" || metadata === null || !("full_name" in metadata)) return null;
  if (typeof metadata.full_name !== "string") return null;
  const name = metadata.full_name.replace(/\s+/g, " ").trim();
  const characters = Array.from(name);
  if (characters.length === 0) return null;
  return characters.length > MAX_NAME_LENGTH ? `${characters.slice(0, MAX_NAME_LENGTH).join("")}…` : name;
}
