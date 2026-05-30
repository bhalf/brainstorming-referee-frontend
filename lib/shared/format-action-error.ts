export function formatActionError(err: unknown, fallback = 'Unbekannter Fehler'): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string' && err) return err;
  if (err && typeof err === 'object' && 'error' in err && typeof (err as Record<string, unknown>).error === 'string') {
    return (err as { error: string }).error;
  }
  return fallback;
}
