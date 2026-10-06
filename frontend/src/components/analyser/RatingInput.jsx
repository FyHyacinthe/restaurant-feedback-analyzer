import { useId } from 'react';
import { cn } from '../../lib/cn';

export default function RatingInput({ value, onChange }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={`${id}-label`}>
      <p id={`${id}-label`} className="mb-1.5 text-sm font-medium">
        Note <span className="font-normal text-muted">(optionnelle)</span>
      </p>
      <div className="inline-flex">
        {[1, 2, 3, 4, 5].map((n) => {
          const selected = value === n;
          return (
            <button
              key={n}
              type="button"
              aria-pressed={selected}
              aria-label={`${n} sur 5`}
              onClick={() => onChange(selected ? null : n)}
              className={cn(
                '-ml-px h-11 w-11 border text-base font-medium tabular-nums transition-colors',
                'first:ml-0 first:rounded-l last:rounded-r',
                selected
                  ? 'relative z-10 border-primary bg-primary text-white'
                  : 'border-line bg-surface text-ink hover:bg-primary-soft',
              )}
            >
              {n}
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-sm text-muted">
        1 = très insatisfait, 5 = très satisfait. Cliquez de nouveau pour retirer la note.
      </p>
    </div>
  );
}
