import { Activity } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Monitoring() {
  useDocumentTitle('Monitoring');
  return (
    <>
      <PageHeader
        eyebrow="Côté responsable"
        title="Monitoring"
        description="Santé de l'API et du modèle, dérive des données et recommandation de ré-entraînement."
      />
      <EmptyState
        icon={Activity}
        title="Suivi du modèle à venir"
        description="L'état de l'API, la dérive des données et les alertes seront ajoutés dans une prochaine étape."
      />
    </>
  );
}
