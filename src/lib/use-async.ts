import { useEffect, useState } from 'react';

export type AsyncState<T> = { status: 'loading' } | { status: 'error'; error: unknown } | { status: 'ready'; value: T };

/** Runs an async loader when `key` changes. Ignores results from stale keys. */
export function useAsync<T>(key: string, load: () => Promise<T>): AsyncState<T> {
  const [state, setState] = useState<{ key: string; value: AsyncState<T> }>({ key, value: { status: 'loading' } });

  useEffect(() => {
    let cancelled = false;
    load().then(
      (value) => !cancelled && setState({ key, value: { status: 'ready', value } }),
      (error: unknown) => !cancelled && setState({ key, value: { status: 'error', error } }),
    );
    return () => {
      cancelled = true;
    };
    // `load` is recreated each render; `key` identifies what is loaded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state.key === key ? state.value : { status: 'loading' };
}
