import { useState } from 'react';
import { cn } from '../../lib/cn';

export default function ReviewText({ text }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 90;
  return (
    <div>
      <p className={cn('whitespace-pre-line break-words leading-snug', long && !open && 'line-clamp-3')}>
        {text}
      </p>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="mt-0.5 rounded py-1 text-sm font-medium text-primary hover:underline"
        >
          {open ? 'Voir moins' : 'Voir plus'}
        </button>
      )}
    </div>
  );
}
