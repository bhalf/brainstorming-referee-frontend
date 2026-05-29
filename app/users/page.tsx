'use client';

export default function UsersPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6 animate-fade-in">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Benutzer</h1>
          <p className="text-[var(--text-tertiary)] text-sm mt-0.5">Benutzerverwaltung</p>
        </div>
      </div>

      <div className="text-center py-20 animate-fade-in">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/5 mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--text-tertiary)]">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <p className="text-[var(--text-secondary)] text-base">Benutzerverwaltung</p>
        <p className="text-[var(--text-tertiary)] text-sm mt-1">Wird in einer zukünftigen Version verfügbar sein.</p>
      </div>
    </div>
  );
}
