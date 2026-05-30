export function ActionErrorMessage({
  error,
  variant = 'inline',
}: {
  error: string | null;
  variant?: 'inline' | 'card';
}) {
  if (!error) return null;
  if (variant === 'card') {
    return (
      <div className="glass-sm p-4 border-rose-500/20 bg-rose-500/5 animate-fade-in">
        <p className="text-rose-400 text-sm">{error}</p>
      </div>
    );
  }
  return <p className="text-sm text-rose-400">{error}</p>;
}
