import { LayoutDashboard } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Dashboard() {
  useDocumentTitle('Dashboard');
  return (
    <>
      <PageHeader
        eyebrow="Côté responsable"
        title="Dashboard"
        description="Satisfaction des clients, aspects les plus appréciés ou critiqués et problèmes récurrents."
      />
      <EmptyState
        icon={LayoutDashboard}
        title="Indicateurs à venir"
        description="Les statistiques et graphiques seront ajoutés dans une prochaine étape."
      />
    </>
  );
}
