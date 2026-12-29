import { isResourceId, RESOURCE_BUCKET } from "@/lib/resources";
import { requireAuthenticatedClient } from "@/lib/supabase/server";

/** Durée de validité du lien, en secondes : le temps d'ouvrir un gros fichier. */
const LINK_DURATION = 300;

/** Affiché seul dans le nouvel onglet : aucune donnée de la demande n'y est reprise. */
function message(status: number, text: string) {
  return new Response(`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>NexaMind AI</title><body style="font-family:system-ui;padding:32px"><p>${text}</p></body></html>`, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}

/** Ouvre le PDF d'origine par un lien temporaire. Le fichier reste privé : seul son propriétaire obtient ce lien. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const valid = isResourceId(id);
  const supabase = await requireAuthenticatedClient(valid ? `/ressources/${id}` : "/ressources");
  const notFound = () => message(404, "Ce PDF n’existe plus ou n’est pas dans votre espace. Fermez cet onglet et revenez à vos ressources.");
  const unavailable = () => message(503, "Le PDF n’a pas pu être ouvert. Vérifiez votre connexion, puis rechargez cet onglet.");
  if (!valid) return notFound();

  // Lu avec les droits de la personne : un autre compte ne trouve pas ce document.
  const { data: resource, error } = await supabase.from("resources").select("storage_path").eq("id", id).maybeSingle();
  if (error) return unavailable();
  if (!resource?.storage_path.toLowerCase().endsWith(".pdf")) return notFound();

  const { data: link, error: linkError } = await supabase.storage.from(RESOURCE_BUCKET).createSignedUrl(resource.storage_path, LINK_DURATION);
  if (linkError) {
    console.error("Lien vers le PDF d'origine impossible", linkError.message);
    // Un retrait interrompu peut laisser le document sans son fichier : réessayer ne servirait à rien.
    // Un espace de stockage introuvable (« Bucket not found ») est un défaut de réglage, pas un fichier absent.
    const isMissing = (linkError.statusCode === "404" || linkError.status === 404) && !/bucket/i.test(linkError.message);
    return isMissing ? notFound() : unavailable();
  }
  return new Response(null, { status: 303, headers: { location: link.signedUrl, "cache-control": "no-store", "referrer-policy": "no-referrer" } });
}
