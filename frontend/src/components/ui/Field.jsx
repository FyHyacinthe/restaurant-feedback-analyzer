import { useId } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '../../lib/cn';

const control =
  'w-full rounded border bg-surface px-3 text-base text-ink placeholder:text-muted/70 ' +
  'transition-colors hover:border-primary/40 focus:border-primary disabled:opacity-50';

function Message({ id, hint, error }) {
  if (error) {
    return (
      <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm text-negatif-strong">
        <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="mt-1.5 text-sm text-muted">
        {hint}
      </p>
    );
  }
  return null;
}

export function Input({ label, hint, error, id, className, ...props }) {
  const auto = useId();
  const fid = id ?? auto;
  const descId = `${fid}-desc`;
  return (
    <div className={className}>
      <label htmlFor={fid} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <input
        id={fid}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? descId : undefined}
        className={cn(control, 'h-11', error ? 'border-negatif' : 'border-line')}
        {...props}
      />
      <Message id={descId} hint={hint} error={error} />
    </div>
  );
}

export function Textarea({ label, hint, error, id, className, rows = 5, ...props }) {
  const auto = useId();
  const fid = id ?? auto;
  const descId = `${fid}-desc`;
  const { maxLength, value } = props;
  const showCount = maxLength && typeof value === 'string';
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={fid} className="text-sm font-medium">
          {label}
        </label>
        {showCount && (
          <span className="text-xs tabular-nums text-muted">
            {value.length} / {maxLength}
          </span>
        )}
      </div>
      <textarea
        id={fid}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? descId : undefined}
        className={cn(control, 'resize-y py-2.5', error ? 'border-negatif' : 'border-line')}
        {...props}
      />
      <Message id={descId} hint={hint} error={error} />
    </div>
  );
}
