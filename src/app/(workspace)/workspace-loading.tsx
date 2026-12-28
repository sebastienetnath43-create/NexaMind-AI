/** Chaque page interne a son propre loading.tsx pour que la navigation entre pages l'affiche. */
export function WorkspaceLoading() {
  return <div className="state-card" role="status"><p>Chargement de votre espace…</p></div>;
}
