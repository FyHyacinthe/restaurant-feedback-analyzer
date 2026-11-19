import { ExternalLink, FileText } from 'lucide-react';
import Button from '../ui/Button';
import { Card, CardTitle } from '../ui/Card';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export default function EvidentlyReport({ reportUrl, open, onToggle }) {
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle>Rapport Evidently AI</CardTitle>
          <p className="mt-1 max-w-prose text-sm text-muted">
            Analyse détaillée : distribution de chaque variable et test statistique utilisé.
          </p>
        </div>
        {reportUrl && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={FileText}
              aria-expanded={open}
              onClick={onToggle}
            >
              {open ? 'Masquer le rapport' : 'Afficher le rapport'}
            </Button>
            <a
              href={reportUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-2 rounded border border-line bg-surface px-3 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-primary-soft"
            >
              Ouvrir dans un onglet
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>
        )}
      </div>

      {!reportUrl && (
        <p className="mt-4 text-sm text-muted">
          {USE_MOCK
            ? 'Mode démonstration : le rapport est disponible avec la vraie API (VITE_USE_MOCK=false).'
            : "Aucun rapport n'est disponible pour le moment."}
        </p>
      )}

      {reportUrl && open && (
        <iframe
          src={reportUrl}
          title="Rapport Evidently AI"
          loading="lazy"
          className="mt-4 h-[70vh] min-h-[480px] w-full rounded border border-line bg-surface"
        />
      )}
    </Card>
  );
}
