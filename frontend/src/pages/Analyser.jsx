import { useEffect, useRef, useState } from 'react';
import { MessageSquareText, Send } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Button from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Textarea } from '../components/ui/Field';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import RatingInput from '../components/analyser/RatingInput';
import ExamplePicker from '../components/analyser/ExamplePicker';
import ResultPanel from '../components/analyser/ResultPanel';
import ResultSkeleton from '../components/analyser/ResultSkeleton';
import useAnalyze from '../hooks/useAnalyze';
import useDocumentTitle from '../hooks/useDocumentTitle';

const MIN = 10;
const MAX = 1000;
const FIELD_ID = 'avis-texte';

export default function Analyser() {
  useDocumentTitle('Analyser un avis');
  const [text, setText] = useState('');
  const [rating, setRating] = useState(null);
  const [fieldError, setFieldError] = useState('');
  const { status, result, text: analysed, error, run, reset } = useAnalyze();
  const lastPayload = useRef(null);
  const headingRef = useRef(null);

  // Résultat prêt : focus pour les lecteurs d'écran, et défilement sur mobile
  useEffect(() => {
    if (status !== 'success' || !headingRef.current) return;
    headingRef.current.focus({ preventScroll: true });
    if (window.matchMedia('(max-width: 1023px)').matches) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      headingRef.current.closest('section')?.scrollIntoView({
        behavior: calm ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }, [status, result]);

  function fail(message) {
    setFieldError(message);
    document.getElementById(FIELD_ID)?.focus();
  }

  function submit(e) {
    e?.preventDefault();
    if (status === 'loading') return;
    const clean = text.trim();
    if (!clean) return fail("Écrivez votre avis avant de lancer l'analyse.");
    if (clean.length < MIN) {
      return fail(`Votre avis est trop court : écrivez au moins ${MIN} caractères pour une analyse fiable.`);
    }
    setFieldError('');
    lastPayload.current = { text: clean, rating };
    run(lastPayload.current);
  }

  function pickExample(value) {
    setText(value);
    setFieldError('');
    document.getElementById(FIELD_ID)?.focus();
  }

  function clearAll() {
    setText('');
    setRating(null);
    setFieldError('');
    reset();
  }

  const loading = status === 'loading';

  return (
    <>
      <PageHeader
        eyebrow="Côté client"
        title="Analyser un avis"
        description="Saisissez un commentaire pour obtenir son sentiment global et celui de chaque aspect du restaurant."
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
        <div className="min-w-0 space-y-8">
          <form onSubmit={submit} noValidate>
            <Card className="space-y-5">
              <Textarea
                id={FIELD_ID}
                label="Votre avis"
                rows={7}
                maxLength={MAX}
                placeholder="Décrivez votre repas : plats, service, attente, prix…"
                hint="Quelques phrases suffisent. Ctrl + Entrée pour analyser."
                value={text}
                error={fieldError}
                onChange={(e) => {
                  setText(e.target.value);
                  if (fieldError) setFieldError('');
                }}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') submit(e);
                }}
              />
              <RatingInput value={rating} onChange={setRating} />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button type="submit" icon={Send} loading={loading} className="w-full sm:w-auto">
                  {loading ? 'Analyse en cours' : 'Analyser'}
                </Button>
                {(text || status !== 'idle') && (
                  <Button variant="ghost" onClick={clearAll} className="w-full sm:w-auto">
                    Effacer
                  </Button>
                )}
              </div>
            </Card>
          </form>

          <ExamplePicker onPick={pickExample} />
        </div>

        <div aria-live="polite" className="min-w-0">
          {status === 'idle' && (
            <EmptyState
              className="hidden lg:flex"
              icon={MessageSquareText}
              title="Le résultat s'affichera ici"
              description="Sentiment global, aspects détectés et mots qui ont pesé dans la décision."
            />
          )}
          {loading && <ResultSkeleton />}
          {status === 'error' && (
            <ErrorState
              title="L'analyse n'a pas abouti"
              message={error?.message}
              onRetry={() => lastPayload.current && run(lastPayload.current)}
            />
          )}
          {status === 'success' && <ResultPanel ref={headingRef} result={result} text={analysed} />}
        </div>
      </div>
    </>
  );
}
