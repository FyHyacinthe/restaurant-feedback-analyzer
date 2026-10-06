import { Link } from 'react-router-dom';
import { Inbox, ThumbsDown, ThumbsUp } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Overview from '../components/dashboard/Overview';
import SatisfactionTimeline from '../components/dashboard/SatisfactionTimeline';
import AspectRanking from '../components/dashboard/AspectRanking';
import RecurringIssues from '../components/dashboard/RecurringIssues';
import DashboardSkeleton from '../components/dashboard/DashboardSkeleton';
import useFetch from '../hooks/useFetch';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getStats } from '../api/client';
import { COLORS } from '../lib/chart';
import { aspectLabel } from '../lib/sentiment';

const top = (aspects, key) =>
  aspects
    .filter((a) => a[key] > 0)
    .sort((a, b) => b[key] - a[key])
    .slice(0, 5)
    .map((a) => ({ aspect: a.aspect, label: aspectLabel(a.aspect), value: a[key] }));

export default function Dashboard() {
  useDocumentTitle('Dashboard');
  const { status, data, error, reload } = useFetch(getStats);

  return (
    <>
      <PageHeader
        eyebrow="Côté responsable"
        title="Dashboard"
        description="Ce que les clients apprécient, ce qui les insatisfait et comment la satisfaction évolue."
      />

      {status === 'loading' && <DashboardSkeleton />}

      {status === 'error' && (
        <ErrorState
          title="Impossible de charger le tableau de bord"
          message={error?.message}
          onRetry={reload}
        />
      )}

      {status === 'success' && data.total === 0 && (
        <EmptyState
          icon={Inbox}
          title="Aucun avis analysé pour le moment"
          description="Les indicateurs apparaîtront dès que des avis auront été analysés."
          action={
            <Link
              to="/"
              className="inline-flex h-9 items-center rounded border border-transparent bg-primary px-3 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
            >
              Analyser un avis
            </Link>
          }
        />
      )}

      {status === 'success' && data.total > 0 && (
        <div className="space-y-4 md:space-y-6">
          <Overview total={data.total} distribution={data.distribution} />

          <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <SatisfactionTimeline timeline={data.timeline} />
            <RecurringIssues issues={data.recurring_issues} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <AspectRanking
              title="Aspects les plus appréciés"
              description="Nombre d'avis positifs par aspect."
              Icon={ThumbsUp}
              iconClass="text-positif-strong"
              color={COLORS.positif}
              rows={top(data.aspects, 'positif')}
            />
            <AspectRanking
              title="Aspects les plus critiqués"
              description="Nombre d'avis négatifs par aspect."
              Icon={ThumbsDown}
              iconClass="text-negatif-strong"
              color={COLORS.negatif}
              rows={top(data.aspects, 'negatif')}
            />
          </div>
        </div>
      )}
    </>
  );
}
