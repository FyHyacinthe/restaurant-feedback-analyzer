import { useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import QueryState from '../components/monitoring/QueryState';
import StatusBanner from '../components/monitoring/StatusBanner';
import HealthPanel from '../components/monitoring/HealthPanel';
import DriftPanel from '../components/monitoring/DriftPanel';
import ModelQuality from '../components/monitoring/ModelQuality';
import FeatureDrift from '../components/monitoring/FeatureDrift';
import EvidentlyReport from '../components/monitoring/EvidentlyReport';
import useFetch from '../hooks/useFetch';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getDrift, getHealth } from '../api/client';
import { deriveOverall } from '../lib/monitoring';
import { cn } from '../lib/cn';

const settled = (q) => q.status === 'error' || Boolean(q.data);

export default function Monitoring() {
  useDocumentTitle('Monitoring');
  const health = useFetch(getHealth, { keepPrevious: true });
  const drift = useFetch(getDrift, { keepPrevious: true });
  const [reportOpen, setReportOpen] = useState(false);
  const reportRef = useRef(null);

  const refreshing = health.status === 'loading' || drift.status === 'loading';
  const reportUrl = drift.data?.report_url ?? null;

  function refresh() {
    health.reload();
    drift.reload();
  }

  function showReport() {
    setReportOpen(true);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reportRef.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }

  return (
    <>
      <PageHeader
        eyebrow="Côté responsable"
        title="Monitoring"
        description="Santé de l'API et du modèle, dérive des données et recommandation de ré-entraînement."
        actions={
          <Button variant="secondary" icon={RefreshCw} loading={refreshing} onClick={refresh}>
            Actualiser
          </Button>
        }
      />

      <div className="space-y-4 md:space-y-6">
        {settled(health) && settled(drift) ? (
          <StatusBanner
            overall={deriveOverall(health, drift)}
            canShowReport={Boolean(reportUrl)}
            onShowReport={showReport}
          />
        ) : (
          <Skeleton className="h-28" />
        )}

        <QueryState
          query={health}
          skeleton={<Skeleton className="h-36" />}
          errorTitle="Santé du service indisponible"
        >
          {(h) => <HealthPanel health={h} />}
        </QueryState>

        <QueryState
          query={drift}
          skeleton={
            <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <Skeleton className="h-72" />
              <Skeleton className="h-72" />
            </div>
          }
          errorTitle="Analyse de dérive indisponible"
        >
          {(d) => {
            const hasQuality = Boolean(d.performance || d.prediction_distribution);
            return (
              <div className="space-y-4 md:space-y-6">
                <div
                  className={cn(
                    'grid gap-4',
                    hasQuality && 'lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]',
                  )}
                >
                  <DriftPanel drift={d} />
                  {hasQuality && (
                    <ModelQuality performance={d.performance} distribution={d.prediction_distribution} />
                  )}
                </div>
                <FeatureDrift features={d.features} />
                <div ref={reportRef} className="scroll-mt-20">
                  <EvidentlyReport
                    reportUrl={d.report_url}
                    open={reportOpen}
                    onToggle={() => setReportOpen((o) => !o)}
                  />
                </div>
              </div>
            );
          }}
        </QueryState>
      </div>
    </>
  );
}
