import { Link } from 'react-router-dom';
import { Card, CardTitle } from '../ui/Card';
import { aspectLabel } from '../../lib/sentiment';

export default function RecurringIssues({ issues }) {
  const max = Math.max(1, ...issues.map((i) => i.count));
  return (
    <Card>
      <CardTitle>Problèmes récurrents</CardTitle>
      <p className="mt-1 text-sm text-muted">Aspects les plus souvent cités négativement.</p>

      {issues.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Aucun problème récurrent détecté pour le moment.</p>
      ) : (
        <ol className="mt-4 space-y-4">
          {issues.map((it, i) => (
            <li key={it.aspect}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="flex min-w-0 items-baseline gap-2">
                  <span className="w-4 shrink-0 text-sm tabular-nums text-muted">{i + 1}</span>
                  <Link
                    to={`/avis?aspect=${it.aspect}&aspect_sentiment=negatif`}
                    className="truncate rounded font-medium hover:text-primary hover:underline"
                  >
                    {aspectLabel(it.aspect)}
                  </Link>
                </span>
                <span className="shrink-0 text-sm text-muted">
                  <strong className="font-semibold tabular-nums text-ink">{it.count}</strong> avis négatifs
                </span>
              </div>
              <div className="ml-6 mt-1.5 h-1.5 rounded-sm bg-line/60" aria-hidden="true">
                <div
                  className="h-full rounded-sm bg-negatif"
                  style={{ width: `${(it.count / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
