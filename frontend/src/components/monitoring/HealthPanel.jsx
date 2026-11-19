import { Card, CardTitle } from '../ui/Card';
import StatusBadge from './StatusBadge';
import { HEALTH_LABELS, healthLevel } from '../../lib/monitoring';
import { fmtDuration, fmtInt } from '../../lib/format';

export default function HealthPanel({ health }) {
  const level = healthLevel(health.status);
  const items = [
    { label: 'Statut', value: <StatusBadge level={level} label={HEALTH_LABELS[level]} /> },
    { label: 'Version du modèle', value: health.model_version },
    { label: 'Disponibilité', value: fmtDuration(health.uptime_s) },
    { label: 'Latence médiane', value: `${fmtInt(health.latency_ms_p50)} ms` },
    { label: 'Prédictions (24 h)', value: fmtInt(health.predictions_24h) },
  ];
  return (
    <Card>
      <CardTitle>Santé du service</CardTitle>
      <p className="mt-1 text-sm text-muted">API et modèle en production.</p>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((it) => (
          <div key={it.label} className="min-w-0">
            <dt className="eyebrow">{it.label}</dt>
            <dd className="mt-1.5 text-xl font-semibold tabular-nums">{it.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
