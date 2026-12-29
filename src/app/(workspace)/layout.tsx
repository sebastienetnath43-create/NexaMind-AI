import { Suspense } from "react";
import Link from "next/link";
import { SignOutButton } from "@/app/sign-out-button";
import { ProfileName } from "./profile-name";
import { WorkspaceNav, WorkspaceNavLinks } from "./workspace-nav";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <div className="workspace-layout">
    <aside className="workspace-sidebar">
      <Link className="brand workspace-brand" href="/espace">Nexa<span>Mind</span> <small>AI</small></Link>
      <Suspense fallback={<WorkspaceNavLinks />}><WorkspaceNav /></Suspense>
      <div className="workspace-profile"><span><span className="profile-dot" /><Suspense fallback="Mon espace"><ProfileName /></Suspense></span><SignOutButton /></div>
    </aside>
    <main className="workspace-main">{children}</main>
  </div>;
}
