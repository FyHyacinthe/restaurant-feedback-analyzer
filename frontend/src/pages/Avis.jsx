import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MessageSquareText, SearchX } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import ReviewFilters from '../components/avis/ReviewFilters';
import ReviewTable from '../components/avis/ReviewTable';
import ReviewCards from '../components/avis/ReviewCards';
import Pagination from '../components/avis/Pagination';
import ReviewsSkeleton from '../components/avis/ReviewsSkeleton';
import useFetch from '../hooks/useFetch';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getReviews } from '../api/client';
import { ASPECT_LABELS, SENTIMENTS } from '../lib/sentiment';
import { SORT_OPTIONS } from '../lib/reviewOptions';
import { fmtInt } from '../lib/format';
import { cn } from '../lib/cn';

const LIMIT = 10;
const SENTIMENT_KEYS = Object.keys(SENTIMENTS);
const ASPECT_KEYS = Object.keys(ASPECT_LABELS);
const SORT_KEYS = SORT_OPTIONS.map((o) => o.value);

const pick = (value, allowed) => (allowed.includes(value) ? value : '');

export default function Avis() {
  useDocumentTitle('Avis');
  const [params, setParams] = useSearchParams();
  const listRef = useRef(null);

  // Les filtres vivent dans l'URL : lien partageable, bouton Retour, liens du Dashboard
  const sentiment = pick(params.get('sentiment'), SENTIMENT_KEYS);
  const aspect = pick(params.get('aspect'), ASPECT_KEYS);
  const aspectSentiment = aspect ? pick(params.get('aspect_sentiment'), ['positif', 'negatif']) : '';
  const q = (params.get('q') ?? '').trim();
  const sort = pick(params.get('sort'), SORT_KEYS) || 'date_desc';
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);
  const hasFilters = Boolean(sentiment || aspect || q);

  function update(patch) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries({ page: 1, ...patch })) {
          const isDefault = (k === 'page' && Number(v) === 1) || (k === 'sort' && v === 'date_desc');
          if (v === '' || v == null || isDefault) next.delete(k);
          else next.set(k, String(v));
        }
        return next;
      },
      { replace: true },
    );
  }

  // Recherche : saisie locale, puis mise à jour de l'URL après 300 ms
  const [qInput, setQInput] = useState(q);
  const [syncedQ, setSyncedQ] = useState(q);
  if (q !== syncedQ) {
    // L'URL a changé de l'extérieur (menu, lien) : on réaligne le champ
    setSyncedQ(q);
    if (qInput.trim() !== q) setQInput(q);
  }
  useEffect(() => {
    const t = setTimeout(() => {
      if (qInput.trim() !== q) update({ q: qInput.trim() });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qInput]);

  const fetchReviews = useCallback(
    ({ signal }) =>
      getReviews(
        { page, limit: LIMIT, sentiment, aspect, aspect_sentiment: aspectSentiment, q, sort },
        { signal },
      ),
    [page, sentiment, aspect, aspectSentiment, q, sort],
  );
  const { status, data, error, reload } = useFetch(fetchReviews, { keepPrevious: true });
  const loading = status === 'loading';
  const pages = data ? Math.max(1, Math.ceil(data.total / LIMIT)) : 1;

  // Page hors limites (après un filtre) : retour à la dernière page
  useEffect(() => {
    if (status === 'success' && data.total > 0 && page > pages) update({ page: pages });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, data, page, pages]);

  function goToPage(n) {
    update({ page: n });
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    listRef.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }

  function reset() {
    setQInput('');
    update({ sentiment: '', aspect: '', aspect_sentiment: '', q: '' });
  }

  return (
    <>
      <PageHeader
        eyebrow="Côté responsable"
        title="Avis analysés"
        description="Tous les avis avec leur sentiment global et les aspects détectés."
      />

      <ReviewFilters
        qInput={qInput}
        onQ={setQInput}
        sentiment={sentiment}
        aspect={aspect}
        aspectSentiment={aspectSentiment}
        sort={sort}
        hasFilters={hasFilters}
        onChange={update}
        onReset={reset}
      />

      <div ref={listRef} className="mt-6 scroll-mt-20">
        {status === 'error' && (
          <ErrorState
            title="Impossible de charger les avis"
            message={error?.message}
            onRetry={reload}
          />
        )}

        {loading && !data && <ReviewsSkeleton />}

        {data && data.total === 0 &&
          (hasFilters ? (
            <EmptyState
              icon={SearchX}
              title="Aucun avis ne correspond à ces filtres"
              description="Essayez un autre mot, un autre aspect ou retirez un filtre."
              action={
                <Button variant="secondary" size="sm" onClick={reset}>
                  Réinitialiser les filtres
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={MessageSquareText}
              title="Aucun avis analysé pour le moment"
              description="Les avis envoyés depuis la page Analyser apparaîtront ici."
              action={
                <Link
                  to="/"
                  className="inline-flex h-9 items-center rounded border border-transparent bg-primary px-3 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
                >
                  Analyser un avis
                </Link>
              }
            />
          ))}

        {data && data.total > 0 && (
          <div aria-busy={loading} className={cn('transition-opacity', loading && 'opacity-60')}>
            <p role="status" className="mb-3 text-sm tabular-nums text-muted">
              {fmtInt(data.total)} avis{hasFilters ? ' correspondant aux filtres' : ''}
            </p>
            <ReviewTable items={data.items} />
            <ReviewCards items={data.items} />
            <Pagination
              page={page}
              pages={pages}
              total={data.total}
              limit={LIMIT}
              onChange={goToPage}
            />
          </div>
        )}
      </div>
    </>
  );
}
