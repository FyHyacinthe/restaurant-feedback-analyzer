import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../ui/Button';
import { fmtInt } from '../../lib/format';

export default function Pagination({ page, pages, total, limit, onChange }) {
  const from = (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);
  return (
    <nav
      aria-label="Pagination"
      className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row"
    >
      <p className="text-sm tabular-nums text-muted">
        {fmtInt(from)}–{fmtInt(to)} sur {fmtInt(total)} avis
      </p>
      {pages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={ChevronLeft}
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
          >
            Précédent
          </Button>
          <span className="px-2 text-sm tabular-nums">
            Page {page} sur {pages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= pages}
            onClick={() => onChange(page + 1)}
          >
            Suivant
            <ChevronRight size={16} aria-hidden="true" />
          </Button>
        </div>
      )}
    </nav>
  );
}
