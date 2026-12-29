import Link from "next/link";

export default function WorkspaceNotFound() {
  return <section className="state-card">
    <span className="empty-icon" aria-hidden="true">?</span>
    <h1>Page introuvable</h1>
    <p>Cet élément n’existe pas dans votre espace. Il a peut-être été retiré, ou l’adresse est incomplète.</p>
    <div className="state-actions">
      <Link className="button button-primary" href="/ressources">Voir vos ressources</Link>
      <Link className="button button-secondary" href="/historique">Voir votre historique</Link>
    </div>
  </section>;
}
