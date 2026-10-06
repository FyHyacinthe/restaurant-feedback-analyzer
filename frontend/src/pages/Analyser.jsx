import { PenLine } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Analyser() {
  useDocumentTitle('Analyser un avis');
  return (
    <>
      <PageHeader
        eyebrow="Côté client"
        title="Analyser un avis"
        description="Saisissez un commentaire pour obtenir son sentiment global et celui de chaque aspect du restaurant."
      />
      <EmptyState
        icon={PenLine}
        title="Formulaire de saisie à venir"
        description="Le formulaire et le résultat de l'analyse seront ajoutés dans une prochaine étape."
      />
    </>
  );
}
