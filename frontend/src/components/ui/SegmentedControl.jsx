import { cn } from '../../lib/cn';

const sizes = { sm: 'h-9', md: 'h-11' };

export default function SegmentedControl({
  label,
  options,
  value,
  onChange,
  size = 'sm',
  className,
}) {
  return (
    <div role="group" aria-label={label} className={cn('inline-flex', className)}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(o.value)}
            className={cn(
              '-ml-px grow border px-3 text-sm font-medium transition-colors',
              'first:ml-0 first:rounded-l last:rounded-r',
              sizes[size],
              selected
                ? 'relative z-10 border-primary bg-primary text-white'
                : 'border-line bg-surface text-ink hover:bg-primary-soft',
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
