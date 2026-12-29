import Link from "next/link";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { SearchForm } from "./search-form";

export default async function SearchPage() {
  await requireAuthenticatedClient("/recherche");
  return <>
    <p className="eyebrow">Votre espace privé</p>
    <h1>Recherche dans vos ressources</h1>
    <p className="workspace-lead">Retrouvez un document à partir de quelques mots de son texte ou de son nom.</p>
    <SearchForm />
    <p className="search-links"><Link href="/historique">Voir vos recherches précédentes →</Link></p>
  </>;
}
