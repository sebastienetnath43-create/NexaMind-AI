import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { withSessionTimeout } from "@/lib/supabase/timed-fetch";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { SignOutButton } from "@/app/sign-out-button";

async function hasActiveSession() {
  if (!hasSupabaseEnv()) return false;

  try {
    const supabase = await createClient();
    const { data, error } = await withSessionTimeout(supabase.auth.getClaims());
    return !error && Boolean(data?.claims?.sub);
  } catch {
    return false;
  }
}

async function SessionIndicator() {
  await connection();
  const isSignedIn = await hasActiveSession();
  if (!isSignedIn) return null;

  return (
    <div className="session-controls">
      <p className="session-indicator" role="status"><span aria-hidden="true" /> Compte connecté — votre session est active.</p>
      <Link className="button button-primary" href="/espace">Ouvrir mon espace</Link>
      <SignOutButton />
    </div>
  );
}

export default function Home() {
  return (
    <main className="landing-shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="NexaMind AI, accueil">
          Nexa<span>Mind</span> <small>AI</small>
        </Link>
        <nav className="header-actions" aria-label="Accès au compte">
          <Link className="button button-quiet" href="/connexion">Se connecter</Link>
          <Link className="button button-primary" href="/inscription">Créer un compte</Link>
        </nav>
      </header>

      <section className="landing-content" aria-labelledby="landing-title">
        <div className="landing-copy">
          <p className="eyebrow"><span className="eyebrow-mark" /> Votre espace de travail documentaire</p>
          <Suspense fallback={null}><SessionIndicator /></Suspense>
          <h1 id="landing-title">Retrouvez toutes vos connaissances.</h1>
          <p className="landing-lead">
            Rassemblez vos ressources et retrouvez rapidement les informations utiles à votre travail.
          </p>
          <div className="landing-actions">
            <Link className="button button-primary button-large" href="/inscription">Créer mon compte <span aria-hidden="true">↗</span></Link>
            <Link className="button button-secondary button-large" href="/connexion">J’ai déjà un compte</Link>
          </div>
          <p className="landing-note">Un espace clair pour les ressources et les connaissances de NexaWorks.</p>
        </div>
        <div className="landing-visual" aria-hidden="true">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
          <div className="visual-card visual-card-back"><span className="visual-file file-lilac">MD</span><span className="visual-lines"><i /><i /><i /></span></div>
          <div className="visual-card visual-card-front">
            <div className="visual-card-top"><span className="visual-file">PDF</span><span className="visual-dots">•••</span></div>
            <strong>Guide de lancement</strong><span className="visual-caption">Votre document · Prêt</span>
            <div className="visual-divider" /><div className="visual-search"><span>⌕</span> Comment démarrer un projet ?</div>
            <div className="visual-answer"><span className="answer-spark">✦</span><div><b>Une réponse, avec ses sources.</b><i /><i /></div></div>
          </div>
          <div className="visual-glow" />
        </div>
      </section>
      <footer className="landing-footer"><span>NexaMind AI</span><span>Vos ressources, réunies au même endroit.</span></footer>
    </main>
  );
}
