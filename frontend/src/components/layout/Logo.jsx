import { Link } from 'react-router-dom';

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
        <rect width="32" height="32" rx="6" fill="#2557A7" />
        <rect x="7" y="15" width="4" height="10" rx="1" fill="#fff" />
        <rect x="14" y="8" width="4" height="17" rx="1" fill="#fff" />
        <rect x="21" y="12" width="4" height="13" rx="1" fill="#fff" />
      </svg>
      <span className="leading-none">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted">
          Restaurant
        </span>
        <span className="mt-1 block text-base font-bold text-ink">Feedback Analyzer</span>
      </span>
    </Link>
  );
}
