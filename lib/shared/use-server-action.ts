'use client';

import { useState, useCallback } from 'react';
import { formatActionError } from './format-action-error';

export function useServerAction(fallback = 'Unbekannter Fehler') {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async (action: () => Promise<void>) => {
      setPending(true);
      setError(null);
      try {
        await action();
      } catch (err) {
        setError(formatActionError(err, fallback));
      } finally {
        setPending(false);
      }
    },
    [fallback],
  );

  const clearError = useCallback(() => setError(null), []);

  return { pending, error, run, clearError };
}
