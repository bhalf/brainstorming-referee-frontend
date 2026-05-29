'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { listWorkspaces, createWorkspace } from '@/lib/api-client';
import type { Workspace } from '@/types';

const PLAN_LABELS: Record<string, { label: string; badge: string }> = {
  trial: { label: 'Trial', badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  starter: { label: 'Starter', badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  professional: { label: 'Professional', badge: 'bg-violet-500/10 text-violet-400 border-violet-500/20' },
  academic: { label: 'Academic', badge: 'bg-sky-500/10 text-sky-400 border-sky-500/20' },
  enterprise: { label: 'Enterprise', badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  inactive: { label: 'Inaktiv', badge: 'bg-white/5 text-white/30 border-white/10' },
};

function CreateCustomerModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await createWorkspace({
        name: name.trim(),
        slug: slug.trim() || undefined,
        owner_email: ownerEmail.trim() || undefined,
      });
      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kunde konnte nicht erstellt werden');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass p-6 rounded-2xl max-w-md w-full mx-4">
        <h3 className="text-lg font-bold mb-5">Neuer Kunde</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z.B. Acme GmbH"
              className="input-glass"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Slug <span className="text-[var(--text-tertiary)] font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              placeholder="acme-gmbh"
              className="input-glass font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Owner E-Mail <span className="text-[var(--text-tertiary)] font-normal">(optional)</span>
            </label>
            <input
              type="email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              placeholder="kontakt@acme.ch"
              className="input-glass"
            />
          </div>
          {error && <p className="text-sm text-rose-400">{error}</p>}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-glass flex-1 py-2.5 text-sm">Abbrechen</button>
            <button type="submit" disabled={submitting || !name.trim()} className="btn-primary flex-1 py-2.5 text-sm">
              {submitting ? 'Erstelle...' : 'Erstellen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CustomersPage() {
  const router = useRouter();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await listWorkspaces();
      setWorkspaces(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = workspaces.filter((ws) =>
    ws.name.toLowerCase().includes(search.toLowerCase()) ||
    ws.slug.toLowerCase().includes(search.toLowerCase()) ||
    (ws.billing_email ?? '').toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      {showCreate && (
        <CreateCustomerModal
          onClose={() => setShowCreate(false)}
          onCreated={load}
        />
      )}

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6 animate-fade-in">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Kunden</h1>
            <p className="text-[var(--text-tertiary)] text-sm mt-0.5">
              {workspaces.length} Workspace{workspaces.length !== 1 ? 's' : ''} total
            </p>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary text-sm px-5 py-2.5">
            + Neuer Kunde
          </button>
        </div>

        <div className="mb-4 animate-fade-in">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Suche nach Name, Slug oder E-Mail..."
            className="input-glass max-w-sm text-sm"
          />
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <div className="spinner" />
          </div>
        )}

        {error && (
          <div className="glass-sm p-4 border-rose-500/20 bg-rose-500/5 animate-fade-in">
            <p className="text-rose-400 text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-20 animate-fade-in">
            <p className="text-[var(--text-secondary)]">
              {search ? 'Keine Treffer für diese Suche.' : 'Noch keine Kunden vorhanden.'}
            </p>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="animate-fade-in">
            <div className="glass overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-glass)]">
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">Name</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">Plan</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] hidden md:table-cell">Sessions</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] hidden lg:table-cell">Erstellt</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-glass)]">
                  {filtered.map((ws) => {
                    const planInfo = PLAN_LABELS[ws.plan] ?? { label: ws.plan, badge: 'bg-white/5 text-white/40 border-white/10' };
                    return (
                      <tr
                        key={ws.id}
                        className={`hover:bg-white/[0.03] transition-colors ${ws.plan === 'inactive' ? 'opacity-50' : ''}`}
                      >
                        <td className="px-4 py-3.5">
                          <div>
                            <span className="font-medium text-[var(--text-primary)]">{ws.name}</span>
                            <span className="ml-2 text-xs font-mono text-[var(--text-tertiary)]">{ws.slug}</span>
                          </div>
                          {ws.billing_email && (
                            <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{ws.billing_email}</p>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex items-center text-xs px-2.5 py-1 rounded-full border ${planInfo.badge}`}>
                            {planInfo.label}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 hidden md:table-cell text-[var(--text-secondary)]">
                          {ws.sessions_this_month} / {ws.max_sessions_per_month}
                        </td>
                        <td className="px-4 py-3.5 hidden lg:table-cell text-[var(--text-tertiary)]">
                          {new Date(ws.created_at).toLocaleDateString('de-CH')}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            onClick={() => router.push(`/admin/customers/${ws.id}`)}
                            className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
                          >
                            Detail →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
