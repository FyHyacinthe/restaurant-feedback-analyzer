import { MessageSquareText } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Avis() {
  useDocumentTitle('Avis');
  return (
    <>
      <PageHeader
        eyebrow="Côté responsable"
        title="Avis analysés"
        description="Liste des avis avec leur sentiment, filtrable par sentiment et par aspect."
      />
      <EmptyState
        icon={MessageSquareText}
        title="Tableau des avis à venir"
        description="Le tableau, les filtres et la pagination seront ajoutés dans une prochaine étape."
      />
    </>
  );
}
