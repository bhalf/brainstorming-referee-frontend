'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { listPartners, createPartner } from '@/lib/api-client';
import type { Partner } from '@/types';

function CreatePartnerModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await createPartner({
        name: name.trim(),
        contact_email: contactEmail.trim() || undefined,
        website: website.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Partner konnte nicht erstellt werden');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass p-6 rounded-2xl max-w-md w-full mx-4">
        <h3 className="text-lg font-bold mb-5">Partner hinzufügen</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z.B. Muster Partner AG"
              className="input-glass"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Kontakt E-Mail <span className="text-[var(--text-tertiary)] font-normal">(optional)</span>
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="kontakt@partner.ch"
              className="input-glass"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Website <span className="text-[var(--text-tertiary)] font-normal">(optional)</span>
            </label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://partner.ch"
              className="input-glass"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Notizen <span className="text-[var(--text-tertiary)] font-normal">(optional)</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Interne Notizen..."
              className="input-glass resize-none"
              rows={3}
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

export default function PartnersPage() {
  const router = useRouter();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await listPartners();
      setPartners(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = partners.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.slug.toLowerCase().includes(search.toLowerCase()) ||
    (p.contact_email ?? '').toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      {showCreate && (
        <CreatePartnerModal
          onClose={() => setShowCreate(false)}
          onCreated={load}
        />
      )}

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6 animate-fade-in">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Partner</h1>
            <p className="text-[var(--text-tertiary)] text-sm mt-0.5">
              {partners.length} Partner total
            </p>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary text-sm px-5 py-2.5">
            + Partner hinzufügen
          </button>
        </div>

        <div className="mb-4 animate-fade-in">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nach Name oder E-Mail suchen…"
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
              {search ? 'Keine Treffer für diese Suche.' : 'Noch keine Partner vorhanden.'}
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
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] hidden md:table-cell">Kontakt E-Mail</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] hidden lg:table-cell">Website</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] hidden lg:table-cell">Erstellt</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-glass)]">
                  {filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-4 py-3.5">
                        <div>
                          <span className="font-medium text-[var(--text-primary)]">{p.name}</span>
                          <span className="ml-2 text-xs font-mono text-[var(--text-tertiary)]">{p.slug}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 hidden md:table-cell text-[var(--text-secondary)]">
                        {p.contact_email || '—'}
                      </td>
                      <td className="px-4 py-3.5 hidden lg:table-cell text-[var(--text-tertiary)]">
                        {p.website ? (
                          <a href={p.website} target="_blank" rel="noopener noreferrer" className="text-indigo-400/70 hover:text-indigo-300 transition-colors">
                            {p.website}
                          </a>
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3.5 hidden lg:table-cell text-[var(--text-tertiary)]">
                        {new Date(p.created_at).toLocaleDateString('de-CH')}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => router.push(`/partners/${p.id}`)}
                          className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
                        >
                          Detail →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
