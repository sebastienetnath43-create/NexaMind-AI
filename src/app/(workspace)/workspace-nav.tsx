"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function WorkspaceNav() {
  return <WorkspaceNavLinks pathname={usePathname()} />;
}

/** Sans chemin connu, affiche les mêmes liens sans page active (repli de Suspense). */
export function WorkspaceNavLinks({ pathname = "" }: { pathname?: string }) {
  return <nav className="workspace-nav" aria-label="Navigation principale">
    <Link href="/espace" aria-current={pathname === "/espace" ? "page" : undefined}>⌂ <span>Accueil</span></Link>
    <Link href="/ressources" aria-current={pathname.startsWith("/ressources") ? "page" : undefined}>▤ <span>Ressources</span></Link>
    <Link href="/recherche" aria-current={pathname.startsWith("/recherche") ? "page" : undefined}>⌕ <span>Recherche</span></Link>
    <Link href="/assistant" aria-current={pathname.startsWith("/assistant") ? "page" : undefined}>✧ <span>Assistant</span></Link>
    <Link href="/historique" aria-current={pathname === "/historique" ? "page" : undefined}>◷ <span>Historique</span></Link>
  </nav>;
}
