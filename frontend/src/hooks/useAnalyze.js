import { useCallback, useEffect, useRef, useState } from 'react';
import { predict } from '../api/client';

const IDLE = { status: 'idle', result: null, text: '', error: null };

export default function useAnalyze() {
  const [state, setState] = useState(IDLE);
  const controller = useRef(null);

  const run = useCallback(async ({ text, rating }) => {
    controller.current?.abort();
    const c = new AbortController();
    controller.current = c;
    setState({ status: 'loading', result: null, text, error: null });
    try {
      const result = await predict({ text, rating }, { signal: c.signal });
      if (c.signal.aborted) return;
      setState({ status: 'success', result, text, error: null });
    } catch (error) {
      if (error.name === 'AbortError' || c.signal.aborted) return;
      setState({ status: 'error', result: null, text, error });
    }
  }, []);

  const reset = useCallback(() => {
    controller.current?.abort();
    setState(IDLE);
  }, []);

  useEffect(() => () => controller.current?.abort(), []);

  return { ...state, run, reset };
}
