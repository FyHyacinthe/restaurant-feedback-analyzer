import { ASPECT_SENTIMENTS, aspectLabel } from '../../lib/sentiment';
import { cn } from '../../lib/cn';

// Aspect + sentiment : positif | negatif uniquement
export default function AspectBadge({ aspect, sentiment, className }) {
  const s = ASPECT_SENTIMENTS[sentiment];
  if (!s) return null;
  const { Icon } = s;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-sm',
        s.cls,
        className,
      )}
    >
      <Icon size={14} aria-hidden="true" />
      <span className="font-medium">{aspectLabel(aspect)}</span>
      <span aria-hidden="true">·</span>
      <span>{s.label}</span>
    </span>
  );
}
