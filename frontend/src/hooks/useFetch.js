import { useCallback, useEffect, useState } from 'react';

// fn doit être stable (fonction importée, ou useCallback) et accepter { signal }.
// keepPrevious : garde les données affichées pendant un rechargement (pagination, filtres).
// Le statut « loading » est déduit : aucun résultat ne correspond encore à la requête en cours.
export default function useFetch(fn, { keepPrevious = false } = {}) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ fn: null, tick: -1, data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    fn({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ fn, tick, data, error: null });
      })
      .catch((error) => {
        if (error.name === 'AbortError' || controller.signal.aborted) return;
        setResult({ fn, tick, data: null, error });
      });
    return () => controller.abort();
  }, [fn, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  const settled = result.fn === fn && result.tick === tick;
  if (!settled) {
    return { status: 'loading', data: keepPrevious ? result.data : null, error: null, reload };
  }
  if (result.error) return { status: 'error', data: null, error: result.error, reload };
  return { status: 'success', data: result.data, error: null, reload };
}
