import { Card, CardTitle } from '../ui/Card';
import StatusBadge from './StatusBadge';
import { SENTIMENTS } from '../../lib/sentiment';
import { SWATCH } from '../../lib/chart';
import { fmtPercent, fmtRatio, toPercents } from '../../lib/format';

const ORDER = ['positif', 'neutre', 'negatif'];

function DistributionBar({ label, dist }) {
  const pct = toPercents(ORDER.map((k) => dist[k] ?? 0));
  const summary = ORDER.map((k, i) => `${SENTIMENTS[k].label} ${pct[i]} %`).join(' · ');
  return (
    <div>
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums text-muted">{summary}</span>
      </div>
      <div
        role="img"
        aria-label={`${label} : ${summary}`}
        className="flex h-3 overflow-hidden rounded-sm border border-line"
      >
        {ORDER.map((k, i) =>
          pct[i] ? (
            <div
              key={k}
              className="border-l-2 border-surface first:border-l-0"
              style={{ ...SWATCH[k], width: `${pct[i]}%` }}
            />
          ) : null,
        )}
      </div>
    </div>
  );
}

function Accuracy({ label, scores }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-3xl font-semibold tabular-nums">{fmtPercent(scores.accuracy)}</dd>
      <dd className="text-sm tabular-nums text-muted">F1 {fmtRatio(scores.f1_macro)}</dd>
    </div>
  );
}

export default function ModelQuality({ performance, distribution }) {
  const drop = performance?.available ? performance.accuracy_drop * 100 : 0;
  return (
    <Card>
      <CardTitle>Qualité du modèle</CardTitle>

      {performance && (
        <section className="mt-4">
          <h3 className="eyebrow">Précision sur les avis étiquetés</h3>
          {performance.available ? (
            <>
              <dl className="mt-3 grid grid-cols-2 gap-4">
                <Accuracy label="Référence" scores={performance.reference} />
                <Accuracy label="Récents" scores={performance.current} />
              </dl>
              <p className="mt-3 flex flex-wrap items-center gap-2">
                <StatusBadge
                  level={performance.degraded ? 'alert' : 'ok'}
                  label={performance.degraded ? 'Performance dégradée' : 'Performance stable'}
                />
                <span className="text-sm tabular-nums text-muted">
                  {drop > 0 ? '−' : '+'}
                  {Math.abs(drop).toFixed(1).replace('.', ',')} points
                </span>
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">{performance.reason}</p>
          )}
        </section>
      )}

      {distribution && (
        <section className="mt-6 space-y-3">
          <h3 className="eyebrow">Sentiments prédits</h3>
          <DistributionBar label="Référence" dist={distribution.reference} />
          <DistributionBar label="Avis récents" dist={distribution.current} />
        </section>
      )}
    </Card>
  );
}
