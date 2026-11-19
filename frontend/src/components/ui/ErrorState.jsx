import { AlertTriangle, RotateCw } from 'lucide-react';
import Button from './Button';
import { cn } from '../../lib/cn';

export default function ErrorState({
  title = 'Impossible de charger les données',
  message = "Le serveur n'a pas répondu. Vérifiez votre connexion, puis réessayez.",
  onRetry,
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-start gap-3 rounded-lg border border-negatif/30 bg-negatif-soft p-5 sm:flex-row sm:gap-4',
        className,
      )}
    >
      <AlertTriangle size={20} className="shrink-0 text-negatif-strong" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-negatif-strong">{title}</p>
        <p className="mt-1 text-sm text-ink">{message}</p>
        {onRetry && (
          <Button variant="secondary" size="sm" icon={RotateCw} onClick={onRetry} className="mt-3">
            Réessayer
          </Button>
        )}
      </div>
    </div>
  );
}
