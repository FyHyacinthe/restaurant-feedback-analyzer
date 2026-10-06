import { Card, CardTitle } from '../ui/Card';
import StatusBadge from './StatusBadge';
import { featureLabel } from '../../lib/monitoring';
import { fmtRatio } from '../../lib/format';
import { cn } from '../../lib/cn';

export default function FeatureDrift({ features }) {
  const rows = [...features].sort((a, b) => Number(b.drifted) - Number(a.drifted) || b.score - a.score);
  const n = rows.filter((f) => f.drifted).length;

  return (
    <Card>
      <CardTitle>Dérive par variable</CardTitle>
      <p className="mt-1 text-sm text-muted">
        {n} variable{n > 1 ? 's' : ''} sur {rows.length} en dérive. Plus le score est élevé, plus les
        avis récents s'éloignent de la référence.
      </p>

      <ul className="mt-3 divide-y divide-line border-y border-line">
        {rows.map((f) => (
          <li
            key={f.name}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto]"
          >
            <div className="col-start-1 row-start-1 min-w-0">
              <p className="font-medium">{featureLabel(f.name)}</p>
              <p className="text-xs text-muted">{f.name}</p>
            </div>
            <div className="col-span-2 row-start-2 flex items-center gap-3 sm:col-span-1 sm:col-start-2 sm:row-start-1">
              <div className="h-1.5 flex-1 rounded-sm bg-line/60" aria-hidden="true">
                <div
                  className={cn('h-full rounded-sm', f.drifted ? 'bg-negatif' : 'bg-positif')}
                  style={{ width: `${Math.min(100, f.score * 100)}%` }}
                />
              </div>
              <span className="w-10 text-right text-sm tabular-nums">{fmtRatio(f.score)}</span>
            </div>
            <div className="col-start-2 row-start-1 sm:col-start-3">
              <StatusBadge
                level={f.drifted ? 'alert' : 'ok'}
                label={f.drifted ? 'En dérive' : 'Stable'}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
