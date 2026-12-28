"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function WorkspaceNav() {
  const pathname = usePathname();
  return <nav className="workspace-nav" aria-label="Navigation principale">
    <Link href="/espace" aria-current={pathname === "/espace" ? "page" : undefined}>⌂ <span>Accueil</span></Link>
    <Link href="/ressources" aria-current={pathname.startsWith("/ressources") ? "page" : undefined}>▤ <span>Ressources</span></Link>
    <span className="nav-disabled" aria-disabled="true">✧ <span>Assistant</span></span>
    <span className="nav-disabled" aria-disabled="true">◷ <span>Historique</span></span>
  </nav>;
}
