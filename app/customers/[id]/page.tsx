'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  getWorkspace,
  getWorkspaceSessions,
  updateWorkspace,
  listContacts,
  inviteContactToPortal,
} from '@/lib/api-client';
import { FormField, FormInput, FormSelect } from '@/components/ui/form-field';
import { SectionPlaceholder } from '@/components/ui/section-placeholder';
import { ActionErrorMessage } from '@/components/ui/action-error-message';
import { useServerAction } from '@/lib/shared/use-server-action';
import type { Workspace, WorkspaceMember, Session, WorkspaceUpdateData, LifecycleStatus, Contact, ContactPortalStatus } from '@/types';

type Tab = 'profil' | 'mandate' | 'kontakte';

const PLAN_OPTIONS: { value: Workspace['plan']; label: string }[] = [
  { value: 'trial', label: 'Trial' },
  { value: 'starter', label: 'Starter' },
  { value: 'professional', label: 'Professional' },
  { value: 'academic', label: 'Academic' },
  { value: 'enterprise', label: 'Enterprise' },
  { value: 'inactive', label: 'Inaktiv' },
];

const LIFECYCLE_OPTIONS: { value: LifecycleStatus; label: string }[] = [
  { value: 'prospect', label: 'Interessent' },
  { value: 'active', label: 'Aktiv' },
  { value: 'at_risk', label: 'Gefährdet' },
  { value: 'dormant', label: 'Inaktiv' },
  { value: 'churned', label: 'Abgewandert' },
];

const PLAN_BADGE: Record<string, string> = {
  trial: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  starter: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  professional: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  academic: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  enterprise: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  inactive: 'bg-white/5 text-white/30 border-white/10',
};

const LIFECYCLE_BADGE: Record<LifecycleStatus, string> = {
  active: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  prospect: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  at_risk: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  dormant: 'bg-white/5 text-white/40 border-white/10',
  churned: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
};

function EditModal({
  workspace,
  onClose,
  onSaved,
}: {
  workspace: Workspace;
  onClose: () => void;
  onSaved: (updated: Workspace) => void;
}) {
  const [name, setName] = useState(workspace.name);
  const [plan, setPlan] = useState<Workspace['plan']>(workspace.plan);
  const [billingEmail, setBillingEmail] = useState(workspace.billing_email ?? '');
  const [maxSessions, setMaxSessions] = useState(workspace.max_sessions_per_month);
  const [maxParticipants, setMaxParticipants] = useState(workspace.max_participants_per_session);
  const { pending: submitting, error, run } = useServerAction('Fehler beim Speichern');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await run(async () => {
      const payload: WorkspaceUpdateData = {};
      if (name.trim() !== workspace.name) payload.name = name.trim();
      if (plan !== workspace.plan) payload.plan = plan;
      if (billingEmail.trim() !== (workspace.billing_email ?? '')) payload.billing_email = billingEmail.trim() || null;
      if (maxSessions !== workspace.max_sessions_per_month) payload.max_sessions_per_month = maxSessions;
      if (maxParticipants !== workspace.max_participants_per_session) payload.max_participants_per_session = maxParticipants;

      if (Object.keys(payload).length === 0) { onClose(); return; }

      const updated = await updateWorkspace(workspace.id, payload);
      onSaved(updated);
      onClose();
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass p-6 rounded-2xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-bold mb-5">Kunde bearbeiten</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Name">
            <FormInput
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Plan">
            <FormSelect value={plan} onChange={(e) => setPlan(e.target.value as Workspace['plan'])}>
              {PLAN_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </FormSelect>
          </FormField>
          <FormField label={<>Billing E-Mail <span className="text-[var(--text-tertiary)] font-normal">(optional)</span></>}>
            <FormInput
              type="email"
              value={billingEmail}
              onChange={(e) => setBillingEmail(e.target.value)}
              placeholder="billing@kunde.ch"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Max Sessions/Monat">
              <FormInput
                type="number"
                min={0}
                value={maxSessions}
                onChange={(e) => setMaxSessions(Number(e.target.value))}
              />
            </FormField>
            <FormField label="Max Teilnehmer">
              <FormInput
                type="number"
                min={1}
                value={maxParticipants}
                onChange={(e) => setMaxParticipants(Number(e.target.value))}
              />
            </FormField>
          </div>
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


function ConfirmDialog({ title, message, onConfirm, onCancel, destructive }: {
  title: string; message: string; onConfirm: () => void; onCancel: () => void; destructive?: boolean;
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
            className={`flex-1 py-2.5 text-sm rounded-xl font-medium transition-all ${
              destructive
                ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20'
                : 'btn-primary'
            }`}
          >
            Bestätigen
          </button>
        </div>
      </div>
    </div>
  );
}

function InlineTextField({
  value,
  placeholder,
  onSave,
  multiline,
  label,
  caption,
}: {
  value: string;
  placeholder?: string;
  onSave: (val: string) => Promise<void>;
  multiline?: boolean;
  label?: string;
  caption?: string;
}) {
  const [local, setLocal] = useState(value);
  const [saving, setSaving] = useState(false);
  const savedRef = useRef(value);

  useEffect(() => {
    setLocal(value);
    savedRef.current = value;
  }, [value]);

  const handleBlur = async () => {
    if (local === savedRef.current) return;
    setSaving(true);
    try {
      await onSave(local);
      savedRef.current = local;
    } finally {
      setSaving(false);
    }
  };

  const sharedClass =
    'w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-indigo-500/40 transition-colors resize-none';

  return (
    <div>
      {label && <p className="text-xs text-[var(--text-tertiary)] mb-1">{label}</p>}
      {multiline ? (
        <textarea
          rows={4}
          value={local}
          placeholder={placeholder}
          onChange={(e) => setLocal(e.target.value)}
          onBlur={handleBlur}
          className={sharedClass}
        />
      ) : (
        <input
          type="text"
          value={local}
          placeholder={placeholder}
          onChange={(e) => setLocal(e.target.value)}
          onBlur={handleBlur}
          className={sharedClass}
        />
      )}
      {caption && (
        <p className="text-[10px] text-[var(--text-tertiary)] mt-1">
          {saving ? 'Speichert…' : caption}
        </p>
      )}
    </div>
  );
}

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [workspace, setWorkspace] = useState<(Workspace & { members: WorkspaceMember[] }) | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('profil');
  const [showEdit, setShowEdit] = useState(false);
  const [inviting, setInviting] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    title: string; message: string; action: () => Promise<void>; destructive?: boolean;
  } | null>(null);

  const load = useCallback(async () => {
    try {
      const [ws, sess, ctcts] = await Promise.all([
        getWorkspace(id),
        getWorkspaceSessions(id, { limit: 50 }),
        listContacts({ organisation_id: id }),
      ]);
      setWorkspace(ws);
      setSessions(sess);
      setContacts(ctcts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kunde nicht gefunden');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const patchWorkspace = useCallback(async (data: WorkspaceUpdateData) => {
    const updated = await updateWorkspace(id, data);
    setWorkspace((prev) => prev ? { ...prev, ...updated } : prev);
  }, [id]);

  const handleDeactivate = () => {
    if (!workspace) return;
    setConfirmAction({
      title: 'Kunde deaktivieren',
      message: `${workspace.name} wird auf "Inaktiv" gesetzt. Bestehende Daten bleiben erhalten.`,
      destructive: true,
      action: async () => {
        const updated = await updateWorkspace(id, { plan: 'inactive' });
        setWorkspace((prev) => prev ? { ...prev, ...updated } : prev);
      },
    });
  };

  const handleReactivate = async () => {
    const updated = await updateWorkspace(id, { plan: 'starter' });
    setWorkspace((prev) => prev ? { ...prev, ...updated } : prev);
  };

  const handleInviteToPortal = async (contact: Contact) => {
    setInviting(contact.id);
    try {
      const updatedAccess = await inviteContactToPortal(contact.id);
      setContacts((prev) =>
        prev.map((c) =>
          c.id === contact.id
            ? { ...c, portal_status: 'invited', portal_access: updatedAccess }
            : c,
        ),
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Einladung fehlgeschlagen');
    } finally {
      setInviting(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ambient flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (error || !workspace) {
    return (
      <div className="min-h-screen bg-ambient flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <p className="text-rose-400 mb-4">{error || 'Kunde nicht gefunden'}</p>
          <button onClick={() => router.push('/customers')} className="btn-glass text-sm px-4 py-2">
            Zurück zur Liste
          </button>
        </div>
      </div>
    );
  }

  const isInactive = workspace.plan === 'inactive';
  const planBadge = PLAN_BADGE[workspace.plan] ?? 'bg-white/5 text-white/40 border-white/10';
  const planLabel = PLAN_OPTIONS.find((o) => o.value === workspace.plan)?.label ?? workspace.plan;

  const lifecycle = (workspace.lifecycle_status ?? 'active') as LifecycleStatus;
  const lifecycleBadge = LIFECYCLE_BADGE[lifecycle] ?? 'bg-white/5 text-white/40 border-white/10';
  const lifecycleLabel = LIFECYCLE_OPTIONS.find((o) => o.value === lifecycle)?.label ?? lifecycle;

  const activeSessions = sessions.filter((s) => ['active', 'idle', 'paused'].includes(s.status));
  const endedSessions = sessions.filter((s) => s.status === 'ended');

  const quotaPercent = workspace.max_sessions_per_month > 0
    ? Math.min(100, (workspace.sessions_this_month / workspace.max_sessions_per_month) * 100)
    : 0;

  const lastUpdated = workspace.updated_at
    ? new Date(workspace.updated_at).toLocaleDateString('de-CH')
    : null;

  return (
    <>
      {showEdit && (
        <EditModal
          workspace={workspace}
          onClose={() => setShowEdit(false)}
          onSaved={(updated) => setWorkspace((prev) => prev ? { ...prev, ...updated } : prev)}
        />
      )}
      {confirmAction && (
        <ConfirmDialog
          title={confirmAction.title}
          message={confirmAction.message}
          destructive={confirmAction.destructive}
          onCancel={() => setConfirmAction(null)}
          onConfirm={async () => {
            await confirmAction.action();
            setConfirmAction(null);
          }}
        />
      )}

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Back nav */}
        <div className="animate-fade-in mb-6">
          <button
            onClick={() => router.push('/customers')}
            className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] text-sm mb-4 transition-colors inline-flex items-center gap-1"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Kunden
          </button>

          {/* Sticky header card */}
          <div className="glass p-5 rounded-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                {/* Name + lifecycle badge */}
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className={`text-xl font-bold tracking-tight ${isInactive ? 'opacity-50' : ''}`}>
                    {workspace.name}
                  </h1>
                  <span className={`inline-flex items-center text-xs px-2.5 py-0.5 rounded-full border ${lifecycleBadge}`}>
                    {lifecycleLabel}
                  </span>
                </div>

                {/* Plan + billing email */}
                <div className="flex items-center gap-2.5 mt-1.5 flex-wrap">
                  <span className={`inline-flex items-center text-xs px-2.5 py-0.5 rounded-full border ${planBadge}`}>
                    {planLabel}
                  </span>
                  {workspace.billing_email && (
                    <span className="text-xs text-[var(--text-tertiary)]">{workspace.billing_email}</span>
                  )}
                  {workspace.responsible_consultant && (
                    <span className="text-xs text-[var(--text-secondary)]">
                      <span className="text-[var(--text-tertiary)]">Consultant: </span>
                      {workspace.responsible_consultant}
                    </span>
                  )}
                </div>

                {/* Quota mini-bar + meta */}
                <div className="flex items-center gap-4 mt-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-white/[0.06] rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all ${quotaPercent > 80 ? 'bg-amber-500' : 'bg-indigo-500'}`}
                        style={{ width: `${quotaPercent}%` }}
                      />
                    </div>
                    <span className="text-xs text-[var(--text-tertiary)]">
                      {workspace.sessions_this_month}/{workspace.max_sessions_per_month} Sessions
                    </span>
                  </div>
                  <span className="text-xs font-mono text-[var(--text-tertiary)] bg-white/[0.06] px-2 py-0.5 rounded-md">
                    {workspace.slug}
                  </span>
                  <span className="text-xs text-[var(--text-tertiary)]">
                    Erstellt {new Date(workspace.created_at).toLocaleDateString('de-CH')}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                {isInactive ? (
                  <button onClick={handleReactivate} className="btn-glass text-sm px-4 py-2 text-emerald-400">
                    Reaktivieren
                  </button>
                ) : (
                  <button onClick={handleDeactivate} className="btn-glass text-sm px-4 py-2 text-rose-400/80 hover:text-rose-400">
                    Deaktivieren
                  </button>
                )}
                <button onClick={() => setShowEdit(true)} className="btn-primary text-sm px-4 py-2">
                  Bearbeiten
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 animate-fade-in">
          {([
            { id: 'profil' as const, label: 'Profil' },
            { id: 'mandate' as const, label: `Sessions (${sessions.length})` },
            { id: 'kontakte' as const, label: `Kontakte (${contacts.length})` },
          ]).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-indigo-500/10 text-indigo-400'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-white/[0.04]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Profil Tab */}
        {activeTab === 'profil' && (
          <div className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left: Workspace settings */}
              <div className="space-y-4">
                <div className="glass-sm p-5 space-y-4">
                  <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Kunden-Details</h2>
                  <div className="space-y-3 text-sm">
                    <div>
                      <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Name</p>
                      <p className="text-[var(--text-primary)]">{workspace.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Slug</p>
                      <p className="font-mono text-[var(--text-primary)]">{workspace.slug}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Plan</p>
                      <span className={`inline-flex items-center text-xs px-2.5 py-0.5 rounded-full border ${planBadge}`}>
                        {planLabel}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Billing E-Mail</p>
                      <p className="text-[var(--text-primary)]">{workspace.billing_email || '—'}</p>
                    </div>
                  </div>
                </div>

                <div className="glass-sm p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Kontingente</h2>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[var(--text-secondary)]">Sessions diesen Monat</span>
                      <span className="text-[var(--text-primary)]">
                        {workspace.sessions_this_month} / {workspace.max_sessions_per_month}
                      </span>
                    </div>
                    <div className="w-full bg-white/[0.06] rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all ${quotaPercent > 80 ? 'bg-amber-500' : 'bg-indigo-500'}`}
                        style={{ width: `${quotaPercent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[var(--text-secondary)]">Max. Teilnehmer pro Session</span>
                      <span className="text-[var(--text-primary)]">{workspace.max_participants_per_session}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Internal section */}
              <div className="space-y-4">
                <div className="glass-sm p-5 space-y-4">
                  <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Intern</h2>

                  {/* Lifecycle dropdown */}
                  <div>
                    <p className="text-xs text-[var(--text-tertiary)] mb-1.5">Status</p>
                    <select
                      value={lifecycle}
                      onChange={async (e) => {
                        await patchWorkspace({ lifecycle_status: e.target.value as LifecycleStatus });
                      }}
                      className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500/40 transition-colors"
                    >
                      {LIFECYCLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Responsible consultant */}
                  <InlineTextField
                    label="Verantwortlicher Consultant"
                    value={workspace.responsible_consultant ?? ''}
                    placeholder="Name des Consultants"
                    onSave={(val) => patchWorkspace({ responsible_consultant: val || null })}
                  />
                </div>

                {/* Internal notes */}
                <div className="glass-sm p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Interne Notizen</h2>
                  <InlineTextField
                    value={workspace.internal_notes ?? ''}
                    placeholder="Interne Notizen zum Kunden…"
                    multiline
                    onSave={(val) => patchWorkspace({ internal_notes: val || null })}
                    caption={lastUpdated ? `Letzte Änderung: ${lastUpdated}` : 'Noch keine Notizen gespeichert'}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mandate Tab */}
        {activeTab === 'mandate' && (
          <div className="space-y-4 animate-fade-in">
            {activeSessions.length > 0 && (
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] mb-2 px-1">
                  Aktiv <span className="opacity-60">({activeSessions.length})</span>
                </h3>
                <div className="space-y-1.5">
                  {activeSessions.map((s) => (
                    <MandateCard key={s.id} session={s} />
                  ))}
                </div>
              </section>
            )}
            {endedSessions.length > 0 && (
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] mb-2 px-1">
                  Beendet <span className="opacity-60">({endedSessions.length})</span>
                </h3>
                <div className="space-y-1.5">
                  {endedSessions.map((s) => (
                    <MandateCard key={s.id} session={s} ended />
                  ))}
                </div>
              </section>
            )}
            {sessions.length === 0 && (
              <div className="text-center py-16 animate-fade-in">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-400">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </div>
                <p className="text-[var(--text-secondary)] text-sm font-medium mb-1">Noch keine Sessions</p>
                <p className="text-[var(--text-tertiary)] text-xs mb-4">Erstelle die erste Session für diesen Kunden.</p>
                <button
                  onClick={() => router.push('/workspace')}
                  className="btn-primary text-sm px-5 py-2.5"
                >
                  Erste Session starten
                </button>
              </div>
            )}
          </div>
        )}

        {/* Kontakte Tab */}
        {activeTab === 'kontakte' && (
          <div className="space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--text-secondary)]">
                {contacts.length} {contacts.length === 1 ? 'Kontakt' : 'Kontakte'}
              </h3>
            </div>
            {contacts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-[var(--text-tertiary)] text-sm">Noch keine Kontakte für diese Organisation.</p>
              </div>
            ) : (
              <div className="space-y-1">
                {contacts.map((contact) => (
                  <ContactRow
                    key={contact.id}
                    contact={contact}
                    onInvite={handleInviteToPortal}
                    loading={inviting === contact.id}
                  />
                ))}
              </div>
            )}
            <div className="mt-4">
              <SectionPlaceholder
                title="Mandate-Zugang"
                message="Mandate-Zugang wird im Mandate-Modul verwaltet."
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

const PORTAL_STATUS_BADGE: Record<ContactPortalStatus, { label: string; cls: string }> = {
  contact_only: { label: 'Kein Zugang', cls: 'bg-white/5 text-white/40 border-white/10' },
  invited:      { label: 'Eingeladen',  cls: 'bg-sky-500/10 text-sky-400 border-sky-500/20' },
  active:       { label: 'Aktiv',       cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  disabled:     { label: 'Deaktiviert', cls: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
};

function ContactRow({
  contact,
  onInvite,
  loading,
}: {
  contact: Contact;
  onInvite?: (contact: Contact) => void;
  loading?: boolean;
}) {
  const displayName = `${contact.first_name} ${contact.last_name}`.trim();
  const portalStatus = (contact.portal_access?.status ?? contact.portal_status) as ContactPortalStatus;
  const badge = PORTAL_STATUS_BADGE[portalStatus] ?? PORTAL_STATUS_BADGE.contact_only;
  return (
    <div className="glass-sm p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-indigo-500/20 flex items-center justify-center text-sm font-bold text-indigo-400">
          {displayName.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">{displayName}</p>
          <p className="text-xs text-[var(--text-tertiary)]">
            {contact.role_title ? `${contact.role_title} · ` : ''}{contact.email ?? '—'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {portalStatus === 'contact_only' && onInvite && (
          <button
            onClick={() => onInvite(contact)}
            disabled={loading}
            className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium disabled:opacity-50"
          >
            {loading ? 'Sende...' : 'Zum Portal einladen'}
          </button>
        )}
        <span className={`text-xs px-2.5 py-1 rounded-full border ${badge.cls}`}>
          {badge.label}
        </span>
      </div>
    </div>
  );
}

function MandateCard({ session, ended }: { session: Session; ended?: boolean }) {
  const isActive = session.status === 'active';
  return (
    <div className={`glass-sm p-4 flex items-center justify-between transition-opacity ${ended ? 'opacity-55' : ''}`}>
      <div className="flex items-center gap-3 min-w-0">
        {isActive ? (
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
        ) : (
          <span className="h-2 w-2 shrink-0 rounded-full bg-white/20" />
        )}
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--text-primary)] truncate">{session.title}</p>
          <p className="text-xs text-[var(--text-tertiary)]">
            {new Date(session.created_at).toLocaleDateString('de-CH')}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0 ml-4">
        <span className={`text-xs px-2 py-0.5 rounded-md border ${
          isActive
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            : ended
            ? 'bg-white/5 text-white/30 border-white/10'
            : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
        }`}>
          {isActive ? 'Aktiv' : ended ? 'Beendet' : session.status}
        </span>
        <span className="text-xs font-mono text-[var(--text-tertiary)] bg-white/[0.06] px-2 py-0.5 rounded">
          {session.join_code}
        </span>
      </div>
    </div>
  );
}
