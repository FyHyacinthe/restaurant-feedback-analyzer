import { useCallback, useEffect, useState } from 'react';

// fn doit être stable (fonction importée, ou useCallback) et accepter { signal }.
// keepPrevious : garde les données affichées pendant un rechargement (pagination, filtres).
export default function useFetch(fn, { keepPrevious = false } = {}) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ status: 'loading', data: keepPrevious ? s.data : null, error: null }));
    fn({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: 'success', data, error: null });
      })
      .catch((error) => {
        if (error.name === 'AbortError' || controller.signal.aborted) return;
        setState({ status: 'error', data: null, error });
      });
    return () => controller.abort();
  }, [fn, tick, keepPrevious]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
