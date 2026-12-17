import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../api/client';

/**
 * Runs an async function when `deps` change and tracks { data, loading, error }.
 * Responses from older requests are ignored, so fast filter changes can't show stale data.
 * The previous data stays visible while reloading, so pages don't flicker.
 */
export default function useAsync(asyncFn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const latestCall = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fn = useCallback(asyncFn, deps);

  const run = useCallback(async () => {
    const callId = ++latestCall.current;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await fn();
      if (callId === latestCall.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (callId === latestCall.current) setState({ data: null, loading: false, error: getErrorMessage(error) });
    }
  }, [fn]);

  useEffect(() => {
    run();
  }, [run]);

  const setData = useCallback((data) => setState((prev) => ({ ...prev, data })), []);

  return { ...state, reload: run, setData };
}
