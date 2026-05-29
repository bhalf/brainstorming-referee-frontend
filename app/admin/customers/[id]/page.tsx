'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  getWorkspace,
  getWorkspaceSessions,
  updateWorkspace,
  inviteMember,
  removeMember,
} from '@/lib/api-client';
import type { Workspace, WorkspaceMember, Session, WorkspaceUpdateData } from '@/types';

type Tab = 'info' | 'sessions' | 'kontakte';

const PLAN_OPTIONS: { value: Workspace['plan']; label: string }[] = [
  { value: 'trial', label: 'Trial' },
  { value: 'starter', label: 'Starter' },
  { value: 'professional', label: 'Professional' },
  { value: 'academic', label: 'Academic' },
  { value: 'enterprise', label: 'Enterprise' },
  { value: 'inactive', label: 'Inaktiv' },
];

const PLAN_BADGE: Record<string, string> = {
  trial: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  starter: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  professional: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  academic: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  enterprise: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  inactive: 'bg-white/5 text-white/30 border-white/10',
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
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Speichern');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass p-6 rounded-2xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-bold mb-5">Kunde bearbeiten</h3>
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
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Plan</label>
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value as Workspace['plan'])}
              className="select-glass"
            >
              {PLAN_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Billing E-Mail <span className="text-[var(--text-tertiary)] font-normal">(optional)</span>
            </label>
            <input
              type="email"
              value={billingEmail}
              onChange={(e) => setBillingEmail(e.target.value)}
              placeholder="billing@kunde.ch"
              className="input-glass"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Max Sessions/Monat</label>
              <input
                type="number"
                min={0}
                value={maxSessions}
                onChange={(e) => setMaxSessions(Number(e.target.value))}
                className="input-glass"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Max Teilnehmer</label>
              <input
                type="number"
                min={1}
                value={maxParticipants}
                onChange={(e) => setMaxParticipants(Number(e.target.value))}
                className="input-glass"
              />
            </div>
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

function InviteModal({ workspaceId, onClose, onDone }: { workspaceId: string; onClose: () => void; onDone: () => void }) {
  const [email, setEmail] = useState('');
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await inviteMember(workspaceId, { email: email.trim(), role: 'member' });
      setInviteUrl(result.invite_url);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Einladung fehlgeschlagen');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass p-6 rounded-2xl max-w-md w-full mx-4">
        <h3 className="text-lg font-bold mb-4">Kontakt einladen</h3>
        {inviteUrl ? (
          <div className="space-y-4">
            <p className="text-sm text-[var(--text-secondary)]">Einladungslink:</p>
            <div className="glass-sm p-3 flex items-center gap-2">
              <code className="flex-1 text-xs text-[var(--text-tertiary)] break-all">{inviteUrl}</code>
              <button
                onClick={async () => { await navigator.clipboard.writeText(inviteUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                className="btn-glass text-xs px-3 py-1.5 shrink-0"
              >
                {copied ? 'Kopiert!' : 'Kopieren'}
              </button>
            </div>
            <button onClick={onClose} className="btn-primary w-full py-2.5 text-sm">Schliessen</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">E-Mail</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-glass" required />
            </div>
            {error && <p className="text-sm text-rose-400">{error}</p>}
            <div className="flex gap-3">
              <button type="button" onClick={onClose} className="btn-glass flex-1 py-2.5 text-sm">Abbrechen</button>
              <button type="submit" disabled={submitting || !email.trim()} className="btn-primary flex-1 py-2.5 text-sm">
                {submitting ? 'Sende...' : 'Einladen'}
              </button>
            </div>
          </form>
        )}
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

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [workspace, setWorkspace] = useState<(Workspace & { members: WorkspaceMember[] }) | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('info');
  const [showEdit, setShowEdit] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    title: string; message: string; action: () => Promise<void>; destructive?: boolean;
  } | null>(null);

  const load = useCallback(async () => {
    try {
      const [ws, sess] = await Promise.all([
        getWorkspace(id),
        getWorkspaceSessions(id, { limit: 50 }),
      ]);
      setWorkspace(ws);
      setSessions(sess);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kunde nicht gefunden');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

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

  const handleRemoveMember = (member: WorkspaceMember) => {
    setConfirmAction({
      title: 'Kontakt entfernen',
      message: `${member.display_name || member.email || member.user_id} wird aus dem Workspace entfernt.`,
      destructive: true,
      action: async () => {
        await removeMember(id, member.user_id);
        await load();
      },
    });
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
          <button onClick={() => router.push('/admin/customers')} className="btn-glass text-sm px-4 py-2">
            Zurück zur Liste
          </button>
        </div>
      </div>
    );
  }

  const isInactive = workspace.plan === 'inactive';
  const planBadge = PLAN_BADGE[workspace.plan] ?? 'bg-white/5 text-white/40 border-white/10';
  const planLabel = PLAN_OPTIONS.find((o) => o.value === workspace.plan)?.label ?? workspace.plan;

  const activeSessions = sessions.filter((s) => ['active', 'idle', 'paused'].includes(s.status));
  const endedSessions = sessions.filter((s) => s.status === 'ended');

  return (
    <>
      {showEdit && (
        <EditModal
          workspace={workspace}
          onClose={() => setShowEdit(false)}
          onSaved={(updated) => setWorkspace((prev) => prev ? { ...prev, ...updated } : prev)}
        />
      )}
      {showInvite && (
        <InviteModal
          workspaceId={id}
          onClose={() => setShowInvite(false)}
          onDone={load}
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
        {/* Header */}
        <div className="animate-fade-in mb-8">
          <button
            onClick={() => router.push('/admin/customers')}
            className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] text-sm mb-3 transition-colors inline-flex items-center gap-1"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Kunden
          </button>

          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className={`text-2xl font-bold tracking-tight ${isInactive ? 'opacity-50' : ''}`}>
                  {workspace.name}
                </h1>
                <span className={`inline-flex items-center text-xs px-2.5 py-1 rounded-full border ${planBadge}`}>
                  {planLabel}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-1.5">
                <span className="text-xs font-mono text-[var(--text-tertiary)] bg-white/[0.06] px-2 py-0.5 rounded-md">
                  {workspace.slug}
                </span>
                {workspace.billing_email && (
                  <span className="text-xs text-[var(--text-tertiary)]">{workspace.billing_email}</span>
                )}
                <span className="text-xs text-[var(--text-tertiary)]">
                  Erstellt {new Date(workspace.created_at).toLocaleDateString('de-CH')}
                </span>
              </div>
            </div>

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

        {/* Tabs */}
        <div className="flex gap-1 mb-6 animate-fade-in">
          {([
            { id: 'info' as const, label: 'Info' },
            { id: 'sessions' as const, label: `Mandate (${sessions.length})` },
            { id: 'kontakte' as const, label: `Kontakte (${workspace.members.length})` },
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

        {/* Info Tab */}
        {activeTab === 'info' && (
          <div className="space-y-4 animate-fade-in">
            <div className="glass-sm p-5 space-y-4">
              <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Workspace-Details</h2>
              <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
                <div>
                  <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Name</p>
                  <p className="text-[var(--text-primary)]">{workspace.name}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Slug</p>
                  <p className="font-mono text-[var(--text-primary)]">{workspace.slug}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Owner</p>
                  <p className="text-[var(--text-primary)]">{workspace.owner_id || '—'}</p>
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
                    className="bg-indigo-500 h-1.5 rounded-full transition-all"
                    style={{ width: `${Math.min(100, workspace.max_sessions_per_month > 0 ? (workspace.sessions_this_month / workspace.max_sessions_per_month) * 100 : 0)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--text-secondary)]">Max. Teilnehmer pro Session</span>
                  <span className="text-[var(--text-primary)]">{workspace.max_participants_per_session}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sessions / Mandate Tab */}
        {activeTab === 'sessions' && (
          <div className="space-y-4 animate-fade-in">
            {activeSessions.length > 0 && (
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] mb-2">
                  Aktiv <span className="opacity-60">{activeSessions.length}</span>
                </h3>
                <div className="space-y-1.5">
                  {activeSessions.map((s) => (
                    <SessionRow key={s.id} session={s} />
                  ))}
                </div>
              </section>
            )}
            {endedSessions.length > 0 && (
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] mb-2">
                  Beendet <span className="opacity-60">{endedSessions.length}</span>
                </h3>
                <div className="space-y-1.5">
                  {endedSessions.map((s) => (
                    <SessionRow key={s.id} session={s} ended />
                  ))}
                </div>
              </section>
            )}
            {sessions.length === 0 && (
              <div className="text-center py-12">
                <p className="text-[var(--text-tertiary)] text-sm">Noch keine Sessions in diesem Workspace.</p>
              </div>
            )}
          </div>
        )}

        {/* Kontakte Tab */}
        {activeTab === 'kontakte' && (
          <div className="space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--text-secondary)]">
                {workspace.members.length} Mitglieder
              </h3>
              <button onClick={() => setShowInvite(true)} className="btn-primary text-xs px-4 py-2">
                Einladen
              </button>
            </div>
            {workspace.members.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-[var(--text-tertiary)] text-sm">Noch keine Mitglieder.</p>
              </div>
            ) : (
              <div className="space-y-1">
                {workspace.members.map((member) => (
                  <div key={member.user_id} className="glass-sm p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-500/20 flex items-center justify-center text-sm font-bold text-indigo-400">
                        {(member.display_name || member.email || member.user_id).charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">
                          {member.display_name || member.email?.split('@')[0] || member.user_id}
                        </p>
                        <p className="text-xs text-[var(--text-tertiary)]">{member.email || member.user_id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full border ${
                        member.role === 'owner'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-white/5 text-[var(--text-tertiary)] border-white/10'
                      }`}>
                        {member.role === 'owner' ? 'Owner' : member.role === 'admin' ? 'Admin' : 'Mitglied'}
                      </span>
                      {member.role !== 'owner' && (
                        <button
                          onClick={() => handleRemoveMember(member)}
                          className="text-[var(--text-tertiary)] hover:text-rose-400 transition-colors"
                          title="Entfernen"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function SessionRow({ session, ended }: { session: Session; ended?: boolean }) {
  const isActive = session.status === 'active';
  return (
    <div className={`glass-sm p-3.5 flex items-center justify-between ${ended ? 'opacity-60' : ''}`}>
      <div className="flex items-center gap-2.5 min-w-0">
        {isActive && (
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
        )}
        <span className="text-sm font-medium text-[var(--text-primary)] truncate">{session.title}</span>
      </div>
      <div className="flex items-center gap-3 shrink-0 ml-4">
        <span className="text-xs font-mono text-[var(--text-tertiary)] bg-white/[0.06] px-2 py-0.5 rounded">
          {session.join_code}
        </span>
        <span className="text-xs text-[var(--text-tertiary)]">
          {new Date(session.created_at).toLocaleDateString('de-CH')}
        </span>
      </div>
    </div>
  );
}
