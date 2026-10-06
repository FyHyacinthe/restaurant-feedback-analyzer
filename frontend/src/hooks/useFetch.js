import { useCallback, useEffect, useState } from 'react';

// fn doit être stable (fonction importée, ou useCallback) et accepter { signal }.
export default function useFetch(fn) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading', data: null, error: null });
    fn({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: 'success', data, error: null });
      })
      .catch((error) => {
        if (error.name === 'AbortError' || controller.signal.aborted) return;
        setState({ status: 'error', data: null, error });
      });
    return () => controller.abort();
  }, [fn, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
