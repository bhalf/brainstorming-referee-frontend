'use client';

import { useState, useEffect, useCallback } from 'react';
import { listContacts, listOrganisations, createContact, inviteContact } from '@/lib/api-client';
import type { Contact, Organisation, ContactCreateData } from '@/types';

const STATUS_CHIP: Record<string, string> = {
  contact_only: 'bg-white/5 text-[var(--text-tertiary)] border-white/10',
  invited: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  active: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
};

const STATUS_LABEL: Record<string, string> = {
  contact_only: 'Kein Portal',
  invited: 'Eingeladen',
  active: 'Aktiv',
};

function CreateContactModal({
  organisations,
  onClose,
  onCreated,
}: {
  organisations: Organisation[];
  onClose: () => void;
  onCreated: () => void;
}) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [organisationId, setOrganisationId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const data: ContactCreateData = {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
      };
      if (email.trim()) data.email = email.trim();
      if (phone.trim()) data.phone = phone.trim();
      if (roleTitle.trim()) data.role_title = roleTitle.trim();
      if (organisationId) data.organisation_id = organisationId;

      await createContact(data);
      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kontakt konnte nicht erstellt werden');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass p-6 rounded-2xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-bold mb-5">Kontakt hinzufügen</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Vorname *</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Max"
                className="input-glass"
                required
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Nachname *</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Mustermann"
                className="input-glass"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              E-Mail <span className="text-[var(--text-tertiary)] font-normal">(optional)</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="max@beispiel.ch"
              className="input-glass"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Telefon <span className="text-[var(--text-tertiary)] font-normal">(optional)</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+41 79 000 00 00"
              className="input-glass"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Funktion <span className="text-[var(--text-tertiary)] font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="z.B. Projektleiterin"
              className="input-glass"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Organisation <span className="text-[var(--text-tertiary)] font-normal">(optional)</span>
            </label>
            <select
              value={organisationId}
              onChange={(e) => setOrganisationId(e.target.value)}
              className="select-glass"
            >
              <option value="">— Keine —</option>
              {organisations.map((org) => (
                <option key={org.id} value={org.id}>{org.name}</option>
              ))}
            </select>
          </div>
          {error && <p className="text-sm text-rose-400">{error}</p>}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-glass flex-1 py-2.5 text-sm">Abbrechen</button>
            <button
              type="submit"
              disabled={submitting || !firstName.trim() || !lastName.trim()}
              className="btn-primary flex-1 py-2.5 text-sm"
            >
              {submitting ? 'Erstelle...' : 'Erstellen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [organisations, setOrganisations] = useState<Organisation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');
  const [inviting, setInviting] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [c, o] = await Promise.all([listContacts(), listOrganisations()]);
      setContacts(c);
      setOrganisations(o);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const orgById = Object.fromEntries(organisations.map((o) => [o.id, o]));

  const filtered = contacts.filter((c) => {
    const fullName = `${c.first_name} ${c.last_name}`.toLowerCase();
    const q = search.toLowerCase();
    return (
      fullName.includes(q) ||
      (c.email ?? '').toLowerCase().includes(q) ||
      (c.role_title ?? '').toLowerCase().includes(q) ||
      (c.organisation_id ? (orgById[c.organisation_id]?.name ?? '').toLowerCase().includes(q) : false)
    );
  });

  const handleInvite = async (contact: Contact) => {
    setInviting(contact.id);
    try {
      const updated = await inviteContact(contact.id);
      setContacts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Einladung fehlgeschlagen');
    } finally {
      setInviting(null);
    }
  };

  return (
    <>
      {showCreate && (
        <CreateContactModal
          organisations={organisations}
          onClose={() => setShowCreate(false)}
          onCreated={load}
        />
      )}

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6 animate-fade-in">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Kontakte</h1>
            <p className="text-[var(--text-tertiary)] text-sm mt-0.5">
              {contacts.length} Kontakt{contacts.length !== 1 ? 'e' : ''} total
            </p>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary text-sm px-5 py-2.5">
            + Kontakt hinzufügen
          </button>
        </div>

        <div className="mb-4 animate-fade-in">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nach Name, E-Mail oder Organisation suchen…"
            className="input-glass max-w-sm text-sm"
          />
        </div>

        {loading && (
          <div className="space-y-2 animate-fade-in">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="glass-sm h-14 rounded-xl animate-pulse opacity-40" />
            ))}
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
              {search ? 'Keine Treffer für diese Suche.' : 'Noch keine Kontakte vorhanden.'}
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
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] hidden md:table-cell">Organisation</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] hidden lg:table-cell">E-Mail</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">Portal</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-glass)]">
                  {filtered.map((c) => {
                    const org = c.organisation_id ? orgById[c.organisation_id] : null;
                    const isInviting = inviting === c.id;
                    return (
                      <tr key={c.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="px-4 py-3.5">
                          <div>
                            <span className="font-medium text-[var(--text-primary)]">
                              {c.first_name} {c.last_name}
                            </span>
                          </div>
                          {c.role_title && (
                            <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{c.role_title}</p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 hidden md:table-cell">
                          {org ? (
                            <a
                              href={`/organisations/${org.id}`}
                              className="text-indigo-400/70 hover:text-indigo-300 transition-colors text-sm"
                            >
                              {org.name}
                            </a>
                          ) : (
                            <span className="text-[var(--text-tertiary)]">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 hidden lg:table-cell text-[var(--text-secondary)]">
                          {c.email || '—'}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex items-center text-xs px-2.5 py-1 rounded-full border ${STATUS_CHIP[c.portal_status] ?? STATUS_CHIP.contact_only}`}>
                            {STATUS_LABEL[c.portal_status] ?? c.portal_status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-3">
                            {c.portal_status === 'contact_only' && (
                              <button
                                onClick={() => handleInvite(c)}
                                disabled={isInviting}
                                className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium disabled:opacity-50"
                              >
                                {isInviting ? 'Sende...' : 'Einladen'}
                              </button>
                            )}
                          </div>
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
