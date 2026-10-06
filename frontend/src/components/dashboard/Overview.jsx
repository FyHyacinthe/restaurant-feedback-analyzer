import { Card } from '../ui/Card';
import { SENTIMENTS } from '../../lib/sentiment';
import { SWATCH } from '../../lib/chart';
import { fmtInt, toPercents } from '../../lib/format';
import { cn } from '../../lib/cn';

const ORDER = ['positif', 'neutre', 'negatif'];
const TEXT = {
  positif: 'text-positif-strong',
  neutre: 'text-neutre-strong',
  negatif: 'text-negatif-strong',
};

export default function Overview({ total, distribution }) {
  const counts = ORDER.map((k) => distribution[k] ?? 0);
  const pct = toPercents(counts);
  const summary = ORDER.map((k, i) => `${SENTIMENTS[k].label} ${pct[i]} %`).join(', ');

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <Card className="flex flex-col justify-between gap-6">
        <p className="eyebrow">Avis analysés</p>
        <p className="text-5xl font-semibold leading-none tabular-nums">{fmtInt(total)}</p>
      </Card>

      <Card>
        <p className="eyebrow">Répartition des sentiments</p>
        <dl className="mt-3 grid grid-cols-3 gap-3">
          {ORDER.map((k, i) => {
            const s = SENTIMENTS[k];
            const { Icon } = s;
            return (
              <div key={k} className="min-w-0">
                <dt className={cn('inline-flex items-center gap-1.5 text-sm font-medium', TEXT[k])}>
                  <Icon size={16} aria-hidden="true" />
                  {s.label}
                </dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums sm:text-3xl">
                  {pct[i]}&nbsp;%
                </dd>
                <dd className="text-sm tabular-nums text-muted">{fmtInt(counts[i])} avis</dd>
              </div>
            );
          })}
        </dl>
        <div
          role="img"
          aria-label={`Répartition : ${summary}`}
          className="mt-4 flex h-3 overflow-hidden rounded-sm border border-line"
        >
          {ORDER.map((k, i) =>
            counts[i] ? (
              <div
                key={k}
                className="border-l-2 border-surface first:border-l-0"
                style={{ ...SWATCH[k], width: `${(counts[i] / total) * 100}%` }}
              />
            ) : null,
          )}
        </div>
      </Card>
    </div>
  );
}
