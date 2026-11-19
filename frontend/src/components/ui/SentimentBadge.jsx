import { SENTIMENTS } from '../../lib/sentiment';
import { cn } from '../../lib/cn';

// Sentiment global : positif | neutre | negatif
export default function SentimentBadge({ sentiment, className }) {
  const s = SENTIMENTS[sentiment];
  if (!s) return null;
  const { Icon } = s;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-sm font-medium',
        s.cls,
        className,
      )}
    >
      <Icon size={16} aria-hidden="true" />
      {s.label}
    </span>
  );
}
