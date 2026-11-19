import { Card, CardTitle } from '../ui/Card';
import { SENTIMENTS } from '../../lib/sentiment';
import { cn } from '../../lib/cn';

const SUPPORT = {
  positif: 'bg-positif-soft text-positif-strong',
  neutre: 'bg-neutre-soft text-neutre-strong',
  negatif: 'bg-negatif-soft text-negatif-strong',
};
const BAR = { positif: 'bg-positif', neutre: 'bg-neutre', negatif: 'bg-negatif' };
// Mot qui va à l'encontre du résultat : soulignement pointillé (pas seulement une couleur)
const OPPOSE =
  'bg-transparent text-ink underline decoration-dashed decoration-2 decoration-muted underline-offset-4';

const norm = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

function segment(text, weights) {
  return text
    .split(/(\p{L}+)/u)
    .map((part, i) => ({ text: part, weight: i % 2 === 1 ? weights.get(norm(part)) : undefined }));
}

const fmt = (n) => Math.abs(n).toFixed(2).replace('.', ',');

export default function Explanation({ text, sentiment, topWords }) {
  if (!topWords?.length) {
    return (
      <Card>
        <CardTitle>Pourquoi ce résultat ?</CardTitle>
        <p className="mt-1 text-sm text-muted">
          Aucune explication n'est disponible pour cet avis : aucun mot n'a clairement pesé dans la
          décision du modèle.
        </p>
      </Card>
    );
  }

  const label = SENTIMENTS[sentiment].label;
  const weights = new Map(topWords.map((w) => [norm(w.word), w.weight]));
  const max = Math.max(...topWords.map((w) => Math.abs(w.weight)));
  const hasOpposing = topWords.some((w) => w.weight < 0);

  return (
    <Card>
      <CardTitle>Pourquoi ce résultat ?</CardTitle>
      <p className="mt-1 text-sm text-muted">Les mots surlignés sont ceux qui ont le plus pesé.</p>

      <p className="mt-4 whitespace-pre-line break-words rounded border border-line bg-page p-3 leading-relaxed">
        {segment(text, weights).map((seg, i) =>
          seg.weight === undefined ? (
            <span key={i}>{seg.text}</span>
          ) : (
            <mark
              key={i}
              className={cn('rounded px-0.5', seg.weight > 0 ? `font-medium ${SUPPORT[sentiment]}` : OPPOSE)}
            >
              {seg.text}
            </mark>
          ),
        )}
      </p>

      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <mark className={cn('rounded px-1 font-medium', SUPPORT[sentiment])}>mot</mark>
          pousse vers « {label} »
        </span>
        {hasOpposing && (
          <span className="inline-flex items-center gap-2">
            <mark className={cn('rounded px-1', OPPOSE)}>mot</mark>
            va à l'encontre
          </span>
        )}
      </p>

      <h3 className="eyebrow mt-5">Mots les plus influents</h3>
      <ul className="mt-3 space-y-2">
        {topWords.map((w) => {
          const supports = w.weight > 0;
          return (
            <li
              key={w.word}
              className="grid grid-cols-[minmax(5rem,8rem)_1fr_3.5rem] items-center gap-3 text-sm"
            >
              <span className="truncate font-medium">{w.word}</span>
              <span className="h-1.5 rounded-sm bg-line/60" aria-hidden="true">
                <span
                  className={cn('block h-full rounded-sm', supports ? BAR[sentiment] : 'bg-muted')}
                  style={{ width: `${Math.round((Math.abs(w.weight) / max) * 100)}%` }}
                />
              </span>
              <span className="text-right tabular-nums text-muted">
                {supports ? '+' : '−'}
                {fmt(w.weight)}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
