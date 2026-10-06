import ErrorState from '../ui/ErrorState';

// Chargement (premier affichage seulement), erreur avec « Réessayer », ou contenu.
export default function QueryState({ query, skeleton, errorTitle, children }) {
  if (query.status === 'error') {
    return <ErrorState title={errorTitle} message={query.error?.message} onRetry={query.reload} />;
  }
  if (!query.data) {
    return (
      <div role="status" aria-label="Chargement en cours">
        {skeleton}
      </div>
    );
  }
  return children(query.data);
}
