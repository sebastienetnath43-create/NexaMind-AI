import Link from "next/link";
import { SignOutButton } from "@/app/sign-out-button";
import { WorkspaceNav } from "./workspace-nav";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <div className="workspace-layout">
    <aside className="workspace-sidebar">
      <Link className="brand workspace-brand" href="/espace">Nexa<span>Mind</span> <small>AI</small></Link>
      <WorkspaceNav />
      <div className="workspace-profile"><span className="profile-dot" />Mon espace<SignOutButton /></div>
    </aside>
    <main className="workspace-main">{children}</main>
  </div>;
}
