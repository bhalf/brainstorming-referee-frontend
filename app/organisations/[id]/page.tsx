'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getOrganisation, updateOrganisation, deleteOrganisation, listContactsByOrganisation, inviteContact } from '@/lib/api-client';
import { FormField, FormInput, FormSelect } from '@/components/ui/form-field';
import { ContactCard } from '@/components/contacts/contact-card';
import { SectionPlaceholder } from '@/components/ui/section-placeholder';
import { ActionErrorMessage } from '@/components/ui/action-error-message';
import { useServerAction } from '@/lib/shared/use-server-action';
import type { Organisation, OrganisationUpdateData, Contact } from '@/types';

const TYPE_LABELS: Record<string, string> = {
  internal: 'Intern',
  customer: 'Kunde',
  partner: 'Partner',
  prospect: 'Prospect',
  external: 'Extern',
  government: 'Behörde',
  academic: 'Akademisch',
};

const TYPE_BADGE: Record<string, string> = {
  internal: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  customer: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  partner: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  prospect: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  external: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  government: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  academic: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
};

const ORG_ACCENT: Record<string, string> = {
  internal: 'org-accent-internal',
  customer: 'org-accent-customer',
  partner: 'org-accent-partner',
  prospect: 'org-accent-prospect',
  external: 'org-accent-customer',
  government: 'org-accent-customer',
  academic: 'org-accent-prospect',
};

function EditModal({
  organisation,
  onClose,
  onSaved,
}: {
  organisation: Organisation;
  onClose: () => void;
  onSaved: (updated: Organisation) => void;
}) {
  const [name, setName] = useState(organisation.name);
  const [type, setType] = useState(organisation.type);
  const [contactEmail, setContactEmail] = useState(organisation.contact_email ?? '');
  const [notes, setNotes] = useState(organisation.notes ?? '');
  const { pending: submitting, error, run } = useServerAction('Fehler beim Speichern');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await run(async () => {
      const payload: OrganisationUpdateData = {};
      if (name.trim() !== organisation.name) payload.name = name.trim();
      if (type !== organisation.type) payload.type = type;
      if (contactEmail.trim() !== (organisation.contact_email ?? '')) payload.contact_email = contactEmail.trim() || null;
      if (notes.trim() !== (organisation.notes ?? '')) payload.notes = notes.trim() || null;

      if (Object.keys(payload).length === 0) { onClose(); return; }

      const updated = await updateOrganisation(organisation.id, payload);
      onSaved(updated);
      onClose();
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass p-6 rounded-2xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-bold mb-5">Organisation bearbeiten</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Name">
            <FormInput
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Typ">
            <FormSelect value={type} onChange={(e) => setType(e.target.value)}>
              <option value="internal">Intern</option>
              <option value="customer">Kunde</option>
              <option value="partner">Partner</option>
              <option value="prospect">Prospect</option>
              <option value="external">Extern</option>
              <option value="government">Behörde</option>
              <option value="academic">Akademisch</option>
            </FormSelect>
          </FormField>
          <FormField label={<>Kontakt E-Mail <span className="text-[var(--text-tertiary)] font-normal">(optional)</span></>}>
            <FormInput
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="kontakt@organisation.ch"
            />
          </FormField>
          <FormField label={<>Notizen <span className="text-[var(--text-tertiary)] font-normal">(optional)</span></>}>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Interne Notizen..."
              className="input-glass resize-none"
              rows={3}
            />
          </FormField>
          <ActionErrorMessage error={error} />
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

type TabId = 'contacts' | 'portal' | 'team' | 'settings';

function PortalSummary({ contacts }: { contacts: Contact[] }) {
  const active = contacts.filter((c) => c.portal_status === 'active').length;
  const invited = contacts.filter((c) => c.portal_status === 'invited').length;
  const contactOnly = contacts.filter((c) => c.portal_status === 'contact_only').length;

  return (
    <div className="grid grid-cols-3 gap-3">
      {[
        { label: 'Aktiv', count: active, cls: 'text-emerald-400' },
        { label: 'Eingeladen', count: invited, cls: 'text-amber-400' },
        { label: 'Nur Kontakt', count: contactOnly, cls: 'text-[var(--text-tertiary)]' },
      ].map(({ label, count, cls }) => (
        <div key={label} className="glass-sm p-4 text-center">
          <p className={`text-2xl font-bold ${cls}`}>{count}</p>
          <p className="text-xs text-[var(--text-tertiary)] mt-1">{label}</p>
        </div>
      ))}
    </div>
  );
}

export default function OrganisationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [organisation, setOrganisation] = useState<Organisation | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('contacts');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await getOrganisation(id);
      setOrganisation(data);
      // default tab based on type
      setActiveTab(data.type === 'internal' ? 'team' : 'contacts');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Organisation nicht gefunden');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadContacts = useCallback(async () => {
    setContactsLoading(true);
    try {
      const data = await listContactsByOrganisation(id);
      setContacts(data);
    } catch {
      // non-fatal: contacts section shows empty
    } finally {
      setContactsLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadContacts(); }, [loadContacts]);

  const handleDelete = async () => {
    try {
      await deleteOrganisation(id);
      router.push('/organisations');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Löschen');
      setShowDelete(false);
    }
  };

  const handleInvite = async (contact: Contact) => {
    setActionLoading(contact.id);
    try {
      const updated = await inviteContact(contact.id);
      setContacts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Einladung fehlgeschlagen');
    } finally {
      setActionLoading(null);
    }
  };

  const handleResendInvite = async (contact: Contact) => {
    setActionLoading(contact.id);
    try {
      const updated = await inviteContact(contact.id);
      setContacts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Einladung fehlgeschlagen');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ambient flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (error || !organisation) {
    return (
      <div className="min-h-screen bg-ambient flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <p className="text-rose-400 mb-4">{error || 'Organisation nicht gefunden'}</p>
          <button onClick={() => router.push('/organisations')} className="btn-glass text-sm px-4 py-2">
            Zurück zur Liste
          </button>
        </div>
      </div>
    );
  }

  const isInternal = organisation.type === 'internal';
  const typeLabel = TYPE_LABELS[organisation.type] ?? organisation.type;
  const typeBadge = TYPE_BADGE[organisation.type] ?? 'bg-white/5 text-white/40 border-white/10';
  const accentClass = ORG_ACCENT[organisation.type] ?? 'org-accent-default';

  const tabs: { id: TabId; label: string }[] = isInternal
    ? [
        { id: 'team', label: 'Team' },
        { id: 'settings', label: 'Einstellungen' },
      ]
    : [
        { id: 'contacts', label: 'Kontakte' },
        { id: 'portal', label: 'Portal-Zugang' },
        { id: 'settings', label: 'Einstellungen' },
      ];

  const activeContactCount = contacts.filter((c) => c.portal_status === 'active').length;
  const invitedContactCount = contacts.filter((c) => c.portal_status === 'invited').length;

  return (
    <>
      {showEdit && (
        <EditModal
          organisation={organisation}
          onClose={() => setShowEdit(false)}
          onSaved={(updated) => setOrganisation(updated)}
        />
      )}
      {showDelete && (
        <ConfirmDialog
          title="Organisation löschen"
          message={`${organisation.name} wird dauerhaft gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.`}
          onCancel={() => setShowDelete(false)}
          onConfirm={handleDelete}
        />
      )}

      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="animate-fade-in mb-6">
          <button
            onClick={() => router.push('/organisations')}
            className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] text-sm mb-3 transition-colors inline-flex items-center gap-1"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Organisationen
          </button>

          {/* Accent bar */}
          <div className={`h-1 rounded-full mb-4 ${accentClass}`} />

          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight">{organisation.name}</h1>
                <span className={`inline-flex items-center text-xs px-2.5 py-1 rounded-full border ${typeBadge}`}>
                  {typeLabel}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                <span className="text-xs font-mono text-[var(--text-tertiary)] bg-white/[0.06] px-2 py-0.5 rounded-md">
                  {organisation.slug}
                </span>
                {organisation.contact_email && (
                  <span className="text-xs text-[var(--text-tertiary)]">{organisation.contact_email}</span>
                )}
                {!isInternal && contacts.length > 0 && (
                  <span className="text-xs text-[var(--text-tertiary)]">
                    {activeContactCount} aktiv · {invitedContactCount} eingeladen · {contacts.filter((c) => c.portal_status === 'contact_only').length} nur Kontakt
                  </span>
                )}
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

        {/* Tabs */}
        <div className="border-b border-[var(--border-glass)] mb-6 animate-fade-in">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-sm font-medium transition-all border-b-2 -mb-px ${
                  activeTab === tab.id
                    ? 'border-indigo-400 text-indigo-300'
                    : 'border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab: Contacts (extern only) */}
        {activeTab === 'contacts' && !isInternal && (
          <div className="space-y-3 animate-fade-in">
            {contactsLoading && (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="glass-sm h-16 rounded-xl animate-pulse opacity-40" />
                ))}
              </div>
            )}
            {!contactsLoading && contacts.length === 0 && (
              <div className="text-center py-12">
                <p className="text-[var(--text-secondary)] text-sm">Noch keine Kontakte für diese Organisation.</p>
              </div>
            )}
            {!contactsLoading && contacts.map((contact) => (
              <ContactCard
                key={contact.id}
                contact={contact}
                onInvite={handleInvite}
                onResendInvite={handleResendInvite}
                loading={actionLoading === contact.id}
              />
            ))}

            {/* Mandate Placeholder */}
            <div className="mt-6">
              <SectionPlaceholder
                title="Mandate-Zugang"
                message="Mandate-Zugang wird im Mandate-Modul verwaltet."
              />
            </div>
          </div>
        )}

        {/* Tab: Portal-Zugang (extern only) */}
        {activeTab === 'portal' && !isInternal && (
          <div className="space-y-4 animate-fade-in">
            <PortalSummary contacts={contacts} />

            <div className="glass-sm p-5">
              <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-3">Status-Übersicht</h3>
              <div className="space-y-2">
                {contacts.filter((c) => c.portal_status !== 'contact_only').map((contact) => (
                  <div key={contact.id} className="flex items-center justify-between py-2 border-b border-[var(--border-glass)] last:border-0">
                    <div>
                      <span className="text-sm text-[var(--text-primary)]">{contact.first_name} {contact.last_name}</span>
                      {contact.email && <span className="text-xs text-[var(--text-tertiary)] ml-2">{contact.email}</span>}
                    </div>
                    <span className={`inline-flex items-center text-xs px-2 py-0.5 rounded-full ${
                      contact.portal_status === 'active' ? 'badge-status-active' :
                      contact.portal_status === 'invited' ? 'badge-status-invited' :
                      'badge-status-disabled'
                    }`}>
                      {contact.portal_status === 'active' ? 'Aktiv' : contact.portal_status === 'invited' ? 'Eingeladen' : 'Deaktiviert'}
                    </span>
                  </div>
                ))}
                {contacts.filter((c) => c.portal_status !== 'contact_only').length === 0 && (
                  <p className="text-sm text-[var(--text-tertiary)]">Noch kein Portal-Zugang vergeben.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab: Team (internal only) */}
        {activeTab === 'team' && isInternal && (
          <div className="space-y-3 animate-fade-in">
            <div className="glass-sm p-5">
              <p className="text-sm text-[var(--text-secondary)]">
                Interne Teammitglieder werden über{' '}
                <a href="/users" className="text-indigo-400 hover:text-indigo-300 transition-colors">
                  Access → Users
                </a>{' '}
                verwaltet.
              </p>
            </div>
          </div>
        )}

        {/* Tab: Einstellungen */}
        {activeTab === 'settings' && (
          <div className="glass-sm p-5 space-y-4 animate-fade-in">
            <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Organisations-Details</h2>
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
              <div>
                <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Name</p>
                <p className="text-[var(--text-primary)]">{organisation.name}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Slug</p>
                <p className="font-mono text-[var(--text-primary)]">{organisation.slug}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Typ</p>
                <p className="text-[var(--text-primary)]">{typeLabel}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Kontakt E-Mail</p>
                <p className="text-[var(--text-primary)]">{organisation.contact_email || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Erstellt</p>
                <p className="text-[var(--text-primary)]">{new Date(organisation.created_at).toLocaleDateString('de-CH')}</p>
              </div>
              {organisation.notes && (
                <div className="col-span-2">
                  <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Notizen</p>
                  <p className="text-[var(--text-primary)] whitespace-pre-wrap">{organisation.notes}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
