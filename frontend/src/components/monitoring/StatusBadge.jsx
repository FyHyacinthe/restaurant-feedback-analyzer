import { LEVELS } from '../../lib/monitoring';
import { cn } from '../../lib/cn';

export default function StatusBadge({ level, label, className }) {
  const { Icon, badge } = LEVELS[level] ?? LEVELS.unknown;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-sm font-medium',
        badge,
        className,
      )}
    >
      <Icon size={16} aria-hidden="true" />
      {label}
    </span>
  );
}
