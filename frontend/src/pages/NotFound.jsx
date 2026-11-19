import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page introuvable');
  return (
    <EmptyState
      icon={SearchX}
      title="Page introuvable"
      description="L'adresse demandée n'existe pas ou a été déplacée."
      action={
        <Link
          to="/"
          className="inline-flex h-9 items-center rounded border border-line bg-surface px-3 text-sm font-medium transition-colors hover:bg-primary-soft"
        >
          Retour à l'analyse
        </Link>
      }
    />
  );
}
