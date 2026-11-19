import SentimentBadge from '../ui/SentimentBadge';
import AspectList from './AspectList';
import ReviewText from './ReviewText';
import { fmtDateTime } from '../../lib/format';

export default function ReviewCards({ items }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2 lg:hidden">
      {items.map((r) => (
        <li key={r.id} className="flex flex-col rounded-lg border border-line bg-surface p-4">
          <div className="flex items-start justify-between gap-3">
            <SentimentBadge sentiment={r.sentiment} />
            <time className="pt-1 text-sm tabular-nums text-muted" dateTime={r.created_at}>
              {fmtDateTime(r.created_at)}
            </time>
          </div>
          <div className="mt-3">
            <ReviewText text={r.text} />
          </div>
          <div className="mt-3">
            <AspectList aspects={r.aspects} />
          </div>
          <div className="mt-auto pt-4">
            <p className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-sm tabular-nums text-muted">
              <span>{r.rating ? `Note ${r.rating}/5` : 'Pas de note'}</span>
              <span>Confiance {Math.round(r.confidence * 100)}&nbsp;%</span>
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
