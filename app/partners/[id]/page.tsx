'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getPartner, updatePartner, deletePartner } from '@/lib/api-client';
import type { Partner, PartnerUpdateData } from '@/types';

function EditModal({
  partner,
  onClose,
  onSaved,
}: {
  partner: Partner;
  onClose: () => void;
  onSaved: (updated: Partner) => void;
}) {
  const [name, setName] = useState(partner.name);
  const [contactEmail, setContactEmail] = useState(partner.contact_email ?? '');
  const [website, setWebsite] = useState(partner.website ?? '');
  const [notes, setNotes] = useState(partner.notes ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload: PartnerUpdateData = {};
      if (name.trim() !== partner.name) payload.name = name.trim();
      if (contactEmail.trim() !== (partner.contact_email ?? '')) payload.contact_email = contactEmail.trim() || null;
      if (website.trim() !== (partner.website ?? '')) payload.website = website.trim() || null;
      if (notes.trim() !== (partner.notes ?? '')) payload.notes = notes.trim() || null;

      if (Object.keys(payload).length === 0) { onClose(); return; }

      const updated = await updatePartner(partner.id, payload);
      onSaved(updated);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Speichern');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass p-6 rounded-2xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-bold mb-5">Partner bearbeiten</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-glass"
              required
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
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-glass flex-1 py-2.5 text-sm">Abbrechen</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1 py-2.5 text-sm">
              {submitting ? 'Speichert...' : 'Speichern'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ConfirmDialog({ title, message, onConfirm, onCancel }: {
  title: string; message: string; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass p-6 rounded-2xl max-w-sm w-full mx-4">
        <h3 className="text-lg font-bold mb-2">{title}</h3>
        <p className="text-sm text-[var(--text-secondary)] mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-glass flex-1 py-2.5 text-sm">Abbrechen</button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 text-sm rounded-xl font-medium transition-all bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20"
          >
            Löschen
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PartnerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [partner, setPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getPartner(id);
      setPartner(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Partner nicht gefunden');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    try {
      await deletePartner(id);
      router.push('/partners');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Löschen');
      setShowDelete(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ambient flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (error || !partner) {
    return (
      <div className="min-h-screen bg-ambient flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <p className="text-rose-400 mb-4">{error || 'Partner nicht gefunden'}</p>
          <button onClick={() => router.push('/partners')} className="btn-glass text-sm px-4 py-2">
            Zurück zur Liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {showEdit && (
        <EditModal
          partner={partner}
          onClose={() => setShowEdit(false)}
          onSaved={(updated) => setPartner(updated)}
        />
      )}
      {showDelete && (
        <ConfirmDialog
          title="Partner löschen"
          message={`${partner.name} wird dauerhaft gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.`}
          onCancel={() => setShowDelete(false)}
          onConfirm={handleDelete}
        />
      )}

      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="animate-fade-in mb-8">
          <button
            onClick={() => router.push('/partners')}
            className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] text-sm mb-3 transition-colors inline-flex items-center gap-1"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Partner
          </button>

          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{partner.name}</h1>
              <div className="flex items-center gap-3 mt-1.5">
                <span className="text-xs font-mono text-[var(--text-tertiary)] bg-white/[0.06] px-2 py-0.5 rounded-md">
                  {partner.slug}
                </span>
                <span className="text-xs text-[var(--text-tertiary)]">
                  Erstellt {new Date(partner.created_at).toLocaleDateString('de-CH')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button onClick={() => setShowDelete(true)} className="btn-glass text-sm px-4 py-2 text-rose-400/80 hover:text-rose-400">
                Löschen
              </button>
              <button onClick={() => setShowEdit(true)} className="btn-primary text-sm px-4 py-2">
                Bearbeiten
              </button>
            </div>
          </div>
        </div>

        <div className="glass-sm p-5 space-y-4 animate-fade-in">
          <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Partner-Details</h2>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
            <div>
              <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Name</p>
              <p className="text-[var(--text-primary)]">{partner.name}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Slug</p>
              <p className="font-mono text-[var(--text-primary)]">{partner.slug}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Kontakt E-Mail</p>
              <p className="text-[var(--text-primary)]">{partner.contact_email || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Website</p>
              {partner.website ? (
                <a href={partner.website} target="_blank" rel="noopener noreferrer" className="text-indigo-400/70 hover:text-indigo-300 transition-colors text-sm">
                  {partner.website}
                </a>
              ) : (
                <p className="text-[var(--text-primary)]">—</p>
              )}
            </div>
            {partner.notes && (
              <div className="col-span-2">
                <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Notizen</p>
                <p className="text-[var(--text-primary)] whitespace-pre-wrap">{partner.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
