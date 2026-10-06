import { Search, X } from 'lucide-react';
import { Card } from '../ui/Card';
import Button from '../ui/Button';
import Select from '../ui/Select';
import SegmentedControl from '../ui/SegmentedControl';
import { ASPECT_LABELS, aspectLabel } from '../../lib/sentiment';

const SENTIMENT_OPTIONS = [
  { value: '', label: 'Tous' },
  { value: 'positif', label: 'Positif' },
  { value: 'neutre', label: 'Neutre' },
  { value: 'negatif', label: 'Négatif' },
];

const ASPECT_OPTIONS = [
  { value: '', label: 'Tous les aspects' },
  ...Object.entries(ASPECT_LABELS).map(([value, label]) => ({ value, label })),
];

const ASPECT_SENTIMENT_OPTIONS = [
  { value: '', label: 'Tous' },
  { value: 'positif', label: 'Positif' },
  { value: 'negatif', label: 'Négatif' },
];

export const SORT_OPTIONS = [
  { value: 'date_desc', label: 'Plus récents' },
  { value: 'date_asc', label: 'Plus anciens' },
  { value: 'note_desc', label: 'Note la plus haute' },
  { value: 'note_asc', label: 'Note la plus basse' },
  { value: 'confiance_asc', label: 'Moins fiables d’abord' },
];

export default function ReviewFilters({
  qInput,
  onQ,
  sentiment,
  aspect,
  aspectSentiment,
  sort,
  hasFilters,
  onChange,
  onReset,
}) {
  return (
    <Card>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_auto_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="avis-recherche" className="mb-1.5 block text-sm font-medium">
            Rechercher dans les avis
          </label>
          <div className="relative">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              id="avis-recherche"
              type="search"
              autoComplete="off"
              value={qInput}
              onChange={(e) => onQ(e.target.value)}
              placeholder="Un mot : attente, dessert…"
              className="h-11 w-full rounded border border-line bg-surface pl-9 pr-3 text-base text-ink transition-colors placeholder:text-muted/70 hover:border-primary/40 focus:border-primary"
            />
          </div>
        </div>

        <div className="sm:col-span-2 lg:col-span-1">
          <p className="mb-1.5 text-sm font-medium">Sentiment</p>
          <SegmentedControl
            label="Filtrer par sentiment"
            size="md"
            className="w-full lg:w-auto"
            options={SENTIMENT_OPTIONS}
            value={sentiment}
            onChange={(v) => onChange({ sentiment: v })}
          />
        </div>

        <Select
          label="Aspect"
          value={aspect}
          options={ASPECT_OPTIONS}
          onChange={(v) => onChange({ aspect: v, aspect_sentiment: '' })}
        />

        <Select
          label="Trier par"
          value={sort}
          options={SORT_OPTIONS}
          onChange={(v) => onChange({ sort: v })}
        />
      </div>

      {aspect && (
        <div className="mt-4">
          <p className="mb-1.5 text-sm font-medium">
            Sentiment sur l'aspect « {aspectLabel(aspect)} »
          </p>
          <SegmentedControl
            label={`Sentiment sur l'aspect ${aspectLabel(aspect)}`}
            size="md"
            className="w-full sm:w-auto"
            options={ASPECT_SENTIMENT_OPTIONS}
            value={aspectSentiment}
            onChange={(v) => onChange({ aspect_sentiment: v })}
          />
        </div>
      )}

      {hasFilters && (
        <div className="mt-4 border-t border-line pt-3">
          <Button variant="ghost" size="sm" icon={X} onClick={onReset}>
            Réinitialiser les filtres
          </Button>
        </div>
      )}
    </Card>
  );
}
