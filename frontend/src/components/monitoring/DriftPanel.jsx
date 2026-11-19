import { FlaskConical } from 'lucide-react';
import { Card, CardTitle } from '../ui/Card';
import StatusBadge from './StatusBadge';
import { DRIFT_LABELS, LEVELS, ageHours } from '../../lib/monitoring';
import { fmtDateTime, fmtInt, fmtRelative } from '../../lib/format';
import { cn } from '../../lib/cn';

export default function DriftPanel({ drift }) {
  const total = drift.features.length;
  const n = drift.features.filter((f) => f.drifted).length;
  const pct = Math.min(100, Math.round(drift.drift_score * 100));
  const thr = Math.min(100, Math.round(drift.threshold * 100));
  const level = LEVELS[drift.status] ? drift.status : 'unknown';
  const stale = ageHours(drift.last_checked) > 24;

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle>Dérive des données</CardTitle>
          <p className="mt-1 text-sm text-muted">
            Écart entre les avis récents et les données d'entraînement.
          </p>
        </div>
        <StatusBadge level={level} label={DRIFT_LABELS[drift.status] ?? 'Statut inconnu'} />
      </div>

      <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="text-5xl font-semibold leading-none tabular-nums">{pct}&nbsp;%</p>
        <p className="text-sm text-muted">
          des variables en dérive ({n} sur {total})
        </p>
      </div>

      <div
        role="img"
        aria-label={`Score de dérive ${pct} %, seuil d'alerte ${thr} %`}
        className="relative mt-4 h-3 rounded-sm bg-line/60"
      >
        <div className={cn('h-full rounded-sm', LEVELS[level].bar)} style={{ width: `${pct}%` }} />
        <div
          aria-hidden="true"
          className="absolute -bottom-1 -top-1 w-0.5 bg-ink"
          style={{ left: `${thr}%` }}
        />
      </div>
      <div className="relative mt-2 h-4 text-xs text-muted" aria-hidden="true">
        <span
          className="absolute -translate-x-1/2 whitespace-nowrap tabular-nums"
          style={{ left: `${thr}%` }}
        >
          Seuil {thr} %
        </span>
      </div>

      <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted">Dernière analyse</dt>
          <dd className="font-medium tabular-nums">
            <time dateTime={drift.last_checked}>{fmtDateTime(drift.last_checked)}</time>{' '}
            <span className={cn('font-normal', stale ? 'text-neutre-strong' : 'text-muted')}>
              ({fmtRelative(drift.last_checked)}
              {stale ? ', analyse ancienne' : ''})
            </span>
          </dd>
        </div>
        {drift.sample_sizes && (
          <div>
            <dt className="text-muted">Avis analysés</dt>
            <dd className="font-medium tabular-nums">
              {fmtInt(drift.sample_sizes.current)} récents · {fmtInt(drift.sample_sizes.reference)} de
              référence
            </dd>
          </div>
        )}
      </dl>

      {drift.demo && (
        <p className="mt-4 inline-flex items-center gap-1.5 rounded border border-line bg-page px-2.5 py-1 text-xs font-medium text-muted">
          <FlaskConical size={14} aria-hidden="true" />
          Données d'exemple
        </p>
      )}
    </Card>
  );
}
