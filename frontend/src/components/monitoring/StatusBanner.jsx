import { FileText } from 'lucide-react';
import Button from '../ui/Button';
import { LEVELS } from '../../lib/monitoring';
import { cn } from '../../lib/cn';

export default function StatusBanner({ overall, canShowReport, onShowReport }) {
  const L = LEVELS[overall.level];
  const { Icon } = L;
  return (
    <section
      role={overall.level === 'alert' ? 'alert' : 'status'}
      aria-label="Statut global"
      className={cn('rounded-lg border p-4 md:p-5', L.panel)}
    >
      <div className="flex items-start gap-3 md:gap-4">
        <Icon size={28} strokeWidth={1.75} aria-hidden="true" className={cn('mt-0.5 shrink-0', L.text)} />
        <div className="min-w-0 flex-1">
          <p className={cn('text-xs font-semibold uppercase tracking-wide', L.text)}>Statut global</p>
          <h2 className={cn('text-xl font-bold md:text-2xl', L.text)}>{overall.title}</h2>
          <p className="mt-1">{overall.message}</p>

          {overall.reasons.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              {overall.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}

          {overall.retrain && (
            <p className="mt-3 border-t border-ink/10 pt-3 text-sm">
              <strong className="font-semibold">Ré-entraînement recommandé.</strong> Les avis récents
              s'éloignent des données d'entraînement : constituez un jeu de données à jour,
              ré-entraînez le modèle, puis relancez l'analyse.
            </p>
          )}

          {canShowReport && (
            <Button variant="secondary" size="sm" icon={FileText} onClick={onShowReport} className="mt-3">
              Voir le rapport Evidently
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
