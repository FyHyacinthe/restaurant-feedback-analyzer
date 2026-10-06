import { forwardRef } from 'react';
import { ASPECT_SENTIMENTS, SENTIMENTS, aspectLabel } from '../../lib/sentiment';
import { cn } from '../../lib/cn';
import Explanation from './Explanation';

function AspectRow({ aspect, sentiment }) {
  const s = ASPECT_SENTIMENTS[sentiment];
  const { Icon } = s;
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <span className="font-medium">{aspectLabel(aspect)}</span>
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-sm font-medium',
          s.cls,
        )}
      >
        <Icon size={14} aria-hidden="true" />
        {s.label}
      </span>
    </li>
  );
}

const ResultPanel = forwardRef(function ResultPanel({ result, text }, headingRef) {
  const s = SENTIMENTS[result.sentiment];
  const { Icon } = s;
  const pct = Math.round(result.confidence * 100);
  const aspects = result.aspects ?? [];

  return (
    <section aria-labelledby="resultat-titre" className="scroll-mt-20 animate-fade-in space-y-4">
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className={cn('flex items-center gap-4 border-b p-4 md:p-5', s.cls)}>
          <Icon size={40} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide">Sentiment global</p>
            <h2
              id="resultat-titre"
              ref={headingRef}
              tabIndex={-1}
              className="text-3xl font-bold leading-tight focus:outline-none"
            >
              {s.label}
            </h2>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs font-semibold uppercase tracking-wide">Confiance</p>
            <p className="text-2xl font-semibold tabular-nums">{pct}&nbsp;%</p>
          </div>
        </div>

        <div className="p-4 md:p-5">
          <h3 className="eyebrow">
            Aspects détectés <span className="tabular-nums">({aspects.length})</span>
          </h3>
          {aspects.length === 0 ? (
            <p className="mt-2 text-sm text-muted">
              Aucun aspect précis du restaurant (nourriture, service, prix…) n'a été repéré dans cet
              avis.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {aspects.map((a) => (
                <AspectRow key={a.aspect} aspect={a.aspect} sentiment={a.sentiment} />
              ))}
            </ul>
          )}
        </div>
      </div>

      <Explanation text={text} sentiment={result.sentiment} topWords={result.explanation?.top_words} />
    </section>
  );
});

export default ResultPanel;
