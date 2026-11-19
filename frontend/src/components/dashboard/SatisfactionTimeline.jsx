import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardTitle } from '../ui/Card';
import SegmentedControl from '../ui/SegmentedControl';
import { COLORS, SWATCH } from '../../lib/chart';
import { fmtShortDate } from '../../lib/format';
import { SENTIMENTS } from '../../lib/sentiment';

const ORDER = ['positif', 'neutre', 'negatif'];
const PERIODS = [
  { value: 4, label: '4 semaines' },
  { value: 8, label: '8 semaines' },
  { value: 0, label: 'Tout' },
];
const tick = { fill: COLORS.muted, fontSize: 12 };

function TimelineTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded border border-line bg-surface p-3 text-sm shadow-pop">
      <p className="font-semibold">Semaine du {row.label}</p>
      <ul className="mt-1.5 space-y-1">
        {ORDER.map((k) => {
          const { Icon, label } = SENTIMENTS[k];
          return (
            <li key={k} className="flex items-center justify-between gap-6">
              <span className="inline-flex items-center gap-1.5">
                <Icon size={14} aria-hidden="true" />
                {label}
              </span>
              <span className="font-semibold tabular-nums">{row[k]}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function SatisfactionTimeline({ timeline }) {
  const [period, setPeriod] = useState(8);
  const rows = (period ? timeline.slice(-period) : timeline).map((w) => ({
    ...w,
    label: fmtShortDate(w.date),
  }));

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle>Évolution de la satisfaction</CardTitle>
          <p className="mt-1 text-sm text-muted">Avis par semaine, selon leur sentiment.</p>
        </div>
        <SegmentedControl label="Période" options={PERIODS} value={period} onChange={setPeriod} />
      </div>

      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-muted">Aucun avis sur cette période.</p>
      ) : (
        <>
          <div className="mt-5 h-64" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} margin={{ top: 8, right: 4, bottom: 0, left: -12 }}>
                <defs>
                  <pattern
                    id="hachures-neutre"
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <rect width="6" height="6" fill={COLORS.neutreSoft} />
                    <rect width="3" height="6" fill={COLORS.neutre} />
                  </pattern>
                  <pattern id="points-negatif" width="6" height="6" patternUnits="userSpaceOnUse">
                    <rect width="6" height="6" fill={COLORS.negatifSoft} />
                    <circle cx="3" cy="3" r="1.6" fill={COLORS.negatif} />
                  </pattern>
                </defs>
                <CartesianGrid vertical={false} stroke={COLORS.line} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={{ stroke: COLORS.line }}
                  tick={tick}
                />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={tick} width={32} />
                <Tooltip content={<TimelineTooltip />} cursor={{ fill: COLORS.primarySoft }} />
                <Bar dataKey="positif" stackId="s" fill={COLORS.positif} isAnimationActive={false} />
                <Bar dataKey="neutre" stackId="s" fill="url(#hachures-neutre)" isAnimationActive={false} />
                <Bar dataKey="negatif" stackId="s" fill="url(#points-negatif)" isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
            {ORDER.map((k) => (
              <li key={k} className="inline-flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-sm border"
                  style={{ ...SWATCH[k], borderColor: COLORS[k] }}
                  aria-hidden="true"
                />
                {SENTIMENTS[k].label}
              </li>
            ))}
          </ul>

          <details className="mt-4 text-sm">
            <summary className="cursor-pointer rounded font-medium text-primary">
              Voir les données du graphique
            </summary>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left tabular-nums">
                <caption className="sr-only">Nombre d'avis par semaine et par sentiment</caption>
                <thead>
                  <tr className="border-b border-line text-muted">
                    <th scope="col" className="py-1.5 pr-4 font-medium">
                      Semaine du
                    </th>
                    {ORDER.map((k) => (
                      <th key={k} scope="col" className="py-1.5 pr-4 font-medium">
                        {SENTIMENTS[k].label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.date} className="border-b border-line">
                      <th scope="row" className="py-1.5 pr-4 font-normal">
                        {r.label}
                      </th>
                      {ORDER.map((k) => (
                        <td key={k} className="py-1.5 pr-4">
                          {r[k]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </Card>
  );
}
