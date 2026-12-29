/**
 * Chaque page interne a son propre loading.tsx pour que la navigation entre pages l'affiche.
 * L'aide apparaît après 15 secondes, en CSS : React n'active pas le code d'un écran d'attente
 * tant que la réponse du serveur n'est pas complète. Le serveur, lui, renonce après 10 secondes.
 */
export function WorkspaceLoading() {
  return <div className="state-card" role="status">
    <p>Chargement de votre espace…</p>
    <div className="slow-loading">
      <p>C’est plus long que prévu. Vérifiez votre connexion, puis rechargez la page.</p>
      {/* Une adresse vide recharge la page en cours. */}
      <a className="button button-secondary" href="">Recharger la page</a>
    </div>
  </div>;
}
