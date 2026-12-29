import Link from "next/link";

export default function NotFound() {
  return <main className="auth-shell">
    <Link className="brand auth-brand" href="/" aria-label="NexaMind AI, accueil">Nexa<span>Mind</span> <small>AI</small></Link>
    <section className="auth-card" aria-labelledby="not-found-title">
      <h1 id="not-found-title">Page introuvable</h1>
      <p className="auth-lead">Cette adresse n’existe pas. Vérifiez-la, ou repartez de l’accueil.</p>
      <Link className="button button-primary auth-submit" href="/">Retour à l’accueil</Link>
    </section>
  </main>;
}
