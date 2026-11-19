import { Component } from 'react';
import ErrorState from './ui/ErrorState';

// Évite la page blanche si un composant plante (ex. réponse d'API inattendue)
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Erreur d'affichage :", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <ErrorState
        title="Cette page a rencontré un problème"
        message="Un affichage inattendu a échoué. Réessayez ; si le problème continue, prévenez l'équipe."
        onRetry={() => this.setState({ error: null })}
      />
    );
  }
}
