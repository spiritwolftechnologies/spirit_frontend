'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, type DecisionRecord, type DashboardResponse, type WorkspaceRecord, type WorkspaceRoleRecord, type WorkspaceMemberRecord, type NotificationRecord, type BusinessDNAResponse } from '@/lib/api';
import { store } from '@/lib/storage';
import { useAuth } from '@/lib/auth';
import AppNavigation from '@/components/AppNavigation';
import Link from 'next/link';

const stages = ['Signal detection', 'Context intelligence', 'Scenario evaluation', 'Decision validation', 'Decision & execution', 'Outcome intelligence'];

export default function WorkspaceConsole() {
  const { session } = useAuth();
  const [workspaces, setWorkspaces] = useState<WorkspaceRecord[]>([]);
  const [workspaceId, setWorkspaceId] = useState('');
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [decisions, setDecisions] = useState<DecisionRecord[]>([]);
  const [title, setTitle] = useState('');
  const [problem, setProblem] = useState('');
  const [decisionContext, setDecisionContext] = useState('');
  const [alternatives, setAlternatives] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [assumptions, setAssumptions] = useState('');
  const [risks, setRisks] = useState('');
  const [newWorkspace, setNewWorkspace] = useState('');
  const [roles, setRoles] = useState<WorkspaceRoleRecord[]>([]);
  const [modules, setModules] = useState<string[]>([]);
  const [members, setMembers] = useState<WorkspaceMemberRecord[]>([]);
  const [roleName, setRoleName] = useState('');
  const [roleModules, setRoleModules] = useState<string[]>(['dashboard', 'analysis']);
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('');
  const [rename, setRename] = useState('');
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [profileName, setProfileName] = useState('');
  const [decisionSearch, setDecisionSearch] = useState('');
  const [businessDNA, setBusinessDNA] = useState<BusinessDNAResponse['businessDNA'] | null>(null);
  const [roleDrafts, setRoleDrafts] = useState<Record<string, string[]>>({});
  const [roleDraftNames, setRoleDraftNames] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const [dash, list, notificationData] = await Promise.all([api.getDashboard(), api.getDecisions().catch(() => ({ decisions: [] })), api.getNotifications()]);
    setDashboard(dash);
    setDecisions(list.decisions);
    setNotifications(notificationData.notifications);
    try { const dna = await api.getBusinessDNA(); setBusinessDNA(dna.businessDNA); }
    catch { setBusinessDNA(null); }
    setRename(dash.workspace.name);
  }, []);

  useEffect(() => {
    let active = true;
    void api.getWorkspaces().then(async ({ workspaces: found }) => {
      let selected = store.get<string>('sw.workspaceId');
      if (!selected || !found.some((workspace) => workspace.id === selected && workspace.status === 'active')) {
        if (!found.length) {
          const result = await api.createWorkspace('My Business');
          selected = result.workspace.id;
          found = [result.workspace];
        } else {
          const activeWorkspace = found.find((workspace) => workspace.status === 'active');
          selected = activeWorkspace?.id || found[0].id;
          if (!activeWorkspace) { await api.restoreWorkspace(selected); found = found.map((workspace) => workspace.id === selected ? { ...workspace, status: 'active' } : workspace); }
        }
        store.set('sw.workspaceId', selected);
      }
      if (!active) return;
      setProfileName(session?.name || '');
      setWorkspaces(found);
      setWorkspaceId(selected);
      await refresh();
      if (found.find((workspace) => workspace.id === selected)?.role === 'admin') {
        const [roleData, memberData] = await Promise.all([api.getRoles(), api.getMembers()]);
        setRoles(roleData.roles); setModules(roleData.modules); setMembers(memberData.members);
        setRoleDrafts(Object.fromEntries(roleData.roles.map((item) => [item.id, item.permissions.modules.includes('*') ? roleData.modules : item.permissions.modules])));
        setRoleDraftNames(Object.fromEntries(roleData.roles.map((item) => [item.id, item.name])));
        setMemberRole(roleData.roles.find((role) => role.name === 'employee')?.id || '');
      } else if (found.find((workspace) => workspace.id === selected)?.role === 'manager') setMembers((await api.getMembers()).members);
    }).catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : 'Workspace data could not be loaded.'); });
    return () => { active = false; };
  }, [refresh, session?.name]);

  async function switchWorkspace(id: string) {
    store.set('sw.workspaceId', id);
    setWorkspaceId(id);
    setError('');
    try {
      await refresh();
      try {
        const [roleData, memberData] = await Promise.all([api.getRoles().catch(() => null), api.getMembers().catch(() => null)]);
        if (roleData) {
          setRoles(roleData.roles); setModules(roleData.modules);
          setRoleDrafts(Object.fromEntries(roleData.roles.map((item) => [item.id, item.permissions.modules.includes('*') ? roleData.modules : item.permissions.modules])));
          setRoleDraftNames(Object.fromEntries(roleData.roles.map((item) => [item.id, item.name])));
          setMemberRole(roleData.roles.find((role) => role.name === 'employee')?.id || '');
        } else { setRoles([]); setModules([]); }
        setMembers(memberData?.members || []);
      } catch { setRoles([]); setModules([]); setMembers([]); }
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Workspace could not be opened.'); }
  }

  async function createWorkspace(event: FormEvent) {
    event.preventDefault();
    if (!newWorkspace.trim()) return;
    setBusy(true);
    try {
      const { workspace } = await api.createWorkspace(newWorkspace.trim());
      setWorkspaces((current) => [...current, workspace]);
      setNewWorkspace('');
      await switchWorkspace(workspace.id);
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Workspace could not be created.'); }
    finally { setBusy(false); }
  }

  async function createDecision(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.createDecision({ title: title.trim(), problem: problem.trim(), context: decisionContext.trim(), alternatives: alternatives.split('\n').map((value) => value.trim()).filter(Boolean), recommendation: recommendation.trim(), assumptions: assumptions.split('\n').map((value) => value.trim()).filter(Boolean), risks: risks.split('\n').map((value) => value.trim()).filter(Boolean) });
      setTitle(''); setProblem(''); setDecisionContext(''); setAlternatives(''); setRecommendation(''); setAssumptions(''); setRisks('');
      await refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Decision could not be saved.'); }
    finally { setBusy(false); }
  }
  async function advanceDecision(decision: DecisionRecord) {
    const nextStage = decision.currentStage + 1;
    if (nextStage > 6) return;
    const summary = window.prompt(`Stage ${nextStage}: ${stages[nextStage - 1]}\nRecord the evidence, validation, decision, or outcome for this stage:`);
    if (!summary?.trim()) return;
    setBusy(true);
    try { await api.advanceDecision(decision.id, nextStage, summary.trim()); await refresh(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Decision stage could not be recorded.'); }
    finally { setBusy(false); }
  }
  async function createTask(decision: DecisionRecord) {
    const title = window.prompt('Execution task name');
    if (!title?.trim()) return;
    const assignee = window.prompt(`Assignee email (optional). Workspace members: ${members.map((member) => member.email).join(', ')}`);
    const owner = assignee?.trim() ? members.find((member) => member.email.toLocaleLowerCase() === assignee.trim().toLocaleLowerCase()) : undefined;
    if (assignee?.trim() && !owner) { setError('Choose a workspace member email as the task owner.'); return; }
    const due = window.prompt('Due date (optional, YYYY-MM-DD)');
    try { await api.createTask(decision.id, title.trim(), owner?.id, due ? new Date(`${due}T23:59:59`).toISOString() : undefined); await refresh(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Task could not be created.'); }
  }
  async function updateTask(decisionId: string, taskId: string, status: string) {
    try { await api.updateTask(decisionId, taskId, status); await refresh(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Task status could not be updated.'); }
  }
  async function addEvidence(decision: DecisionRecord) {
    const title = window.prompt('Evidence title');
    if (!title?.trim()) return;
    const url = window.prompt('Source URL (optional)') || undefined;
    const excerpt = window.prompt('Evidence excerpt or calculation method (optional)') || '';
    try { await api.addDecisionEvidence(decision.id, { kind: url ? 'external' : 'internal', title: title.trim(), url, excerpt, sourceDate: url ? new Date().toISOString() : undefined }); await refresh(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Evidence could not be attached.'); }
  }

  async function submitDecision(id: string) {
    setBusy(true);
    try { await api.submitDecision(id); await refresh(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Decision could not be submitted.'); }
    finally { setBusy(false); }
  }

  async function approve(id: string, action: 'approved' | 'rejected') {
    setBusy(true);
    try { await api.approveDecision(id, action, 'Reviewed in the business command centre.'); await refresh(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Approval could not be recorded.'); }
    finally { setBusy(false); }
  }

  async function saveRole(event: FormEvent) {
    event.preventDefault(); setBusy(true);
    try { const { role } = await api.createRole(roleName, roleModules); setRoles((items) => [...items, role]); setRoleDrafts((items) => ({ ...items, [role.id]: roleModules })); setRoleDraftNames((items) => ({ ...items, [role.id]: role.name })); setRoleName(''); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Role could not be created.'); }
    finally { setBusy(false); }
  }
  async function removeRole(id: string) {
    try { await api.deleteRole(id); setRoles((items) => items.filter((role) => role.id !== id)); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Role could not be deleted.'); }
  }
  async function saveRoleAccess(role: WorkspaceRoleRecord) {
    try { const result = await api.updateRole(role.id, roleDraftNames[role.id] || role.name, roleDrafts[role.id] || []); setRoles((items) => items.map((item) => item.id === role.id ? result.role : item)); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Role access could not be updated.'); }
  }
  async function addMember(event: FormEvent) {
    event.preventDefault(); setBusy(true);
    try { await api.addMember(memberEmail, memberRole); setMemberEmail(''); const { members: updated } = await api.getMembers(); setMembers(updated); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Member could not be added.'); }
    finally { setBusy(false); }
  }
  async function removeMember(id: string) {
    try { await api.removeMember(id); setMembers((items) => items.filter((item) => item.id !== id)); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Member could not be removed.'); }
  }
  async function readNotification(id: string) {
    try { await api.markNotificationRead(id); setNotifications((items) => items.map((item) => item.id === id ? { ...item, readAt: new Date().toISOString() } : item)); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Notification could not be updated.'); }
  }
  async function downloadWorkspaceExport() {
    try { await api.exportWorkspace(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Workspace export failed.'); }
  }
  async function saveProfileName(event: FormEvent) {
    event.preventDefault();
    try { await api.updateProfile(profileName); window.location.reload(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Profile could not be updated.'); }
  }
  async function revokeSessions() {
    try { const result = await api.revokeOtherSessions(); setError(`${result.revoked} other session(s) signed out.`); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Sessions could not be revoked.'); }
  }
  async function renameActiveWorkspace(event: FormEvent) {
    event.preventDefault();
    try { const { workspace } = await api.renameWorkspace(rename); setWorkspaces((items) => items.map((item) => item.id === workspace.id ? { ...item, name: workspace.name } : item)); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Workspace could not be renamed.'); }
  }
  async function archiveActiveWorkspace() {
    try { await api.archiveWorkspace(); setWorkspaces((items) => items.map((item) => item.id === workspaceId ? { ...item, status: 'archived' } : item)); setError('Workspace archived. Restore it from the workspace selector.'); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Workspace could not be archived.'); }
  }
  async function restoreWorkspace(id: string) {
    try { await api.restoreWorkspace(id); setWorkspaces((items) => items.map((item) => item.id === id ? { ...item, status: 'active' } : item)); await switchWorkspace(id); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Workspace could not be restored.'); }
  }
  async function deleteActiveWorkspace() {
    if (!window.confirm('Permanently delete this workspace and its business data?')) return;
    try {
      await api.deleteWorkspace();
      const remaining = workspaces.filter((workspace) => workspace.id !== workspaceId);
      setWorkspaces(remaining);
      if (remaining.length) await switchWorkspace(remaining[0].id);
      else { store.del('sw.workspaceId'); window.location.reload(); }
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Workspace could not be deleted.'); }
  }

  const metricLabels: Record<string, string> = { activeDecisions: 'Active decisions', pendingApprovals: 'Pending approvals', openTasks: 'Open execution tasks', overdueTasks: 'Overdue tasks', decisionsWithRisks: 'Decisions with risks', unreadNotifications: 'Unread notifications' };
  const role = workspaces.find((workspace) => workspace.id === workspaceId)?.role;
  const activeWorkspace = workspaces.find((workspace) => workspace.id === workspaceId);
  const canUse = (module: string) => role === 'admin' || Boolean(activeWorkspace?.modules?.includes('*') || activeWorkspace?.modules?.includes(module));

  return (
    <><AppNavigation /><main className="min-h-screen bg-[#f5f6f2] px-4 py-6 text-[#24352e] sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
          <div><h1 className="text-2xl font-bold sm:text-3xl">Business command centre</h1><p className="mt-1 text-sm text-[#68716e]">Welcome, {session?.name || 'there'}</p></div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-3">
            <select aria-label="Active workspace" className="min-w-0 flex-1 rounded-xl border border-[#dce3dc] bg-white px-3 py-2 sm:flex-none" value={workspaceId} onChange={(event) => { const target = workspaces.find((item) => item.id === event.target.value); if (target?.status === 'archived') void restoreWorkspace(target.id); else void switchWorkspace(event.target.value); }}>
              {workspaces.map((workspace) => <option key={workspace.id} value={workspace.id}>{workspace.name} · {workspace.status === 'archived' ? 'archived — restore' : workspace.role}</option>)}
            </select>
            <Link href="/onboarding" className="rounded-full border border-[#dce3dc] bg-white px-3 py-2 text-center text-sm font-semibold sm:px-4">Business profile</Link>
          </div>
        </div>
        {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(dashboard?.metrics || {}).map(([key, value]) => <article key={key} className="rounded-2xl border border-[#e3e8e1] bg-white p-5"><p className="text-sm text-[#68716e]">{metricLabels[key] || key}</p><p className="mt-2 text-3xl font-bold">{value}</p></article>)}
        </section>
        {businessDNA && (businessDNA.missingFields.length > 0 || businessDNA.conflicts.length > 0) && <section className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5"><h2 className="font-bold text-amber-950">Business DNA needs attention</h2>{businessDNA.missingFields.length > 0 && <p className="mt-2 text-sm text-amber-900">Missing profile details: {businessDNA.missingFields.join(', ')}. <a href="/onboarding" className="underline">Review business profile</a></p>}{businessDNA.conflicts.map((conflict, index) => <p key={`${conflict.fileName}-${index}`} className="mt-2 text-sm text-amber-900">{conflict.field}: profile says “{conflict.profileValue}”; {conflict.fileName} says “{conflict.sourceValue}”. Verify the profile in <a href="/onboarding" className="underline">Business profile</a>.</p>)}</section>}

        {role === 'admin' && <form onSubmit={createWorkspace} className="mt-6 flex gap-2 rounded-2xl border border-[#e3e8e1] bg-white p-4">
          <input aria-label="New workspace name" value={newWorkspace} onChange={(event) => setNewWorkspace(event.target.value)} placeholder="New business workspace" className="min-w-0 flex-1 rounded-lg border border-[#dce3dc] px-3 py-2" />
          <button disabled={busy} className="rounded-lg bg-[#25483d] px-4 py-2 font-semibold text-white">Create workspace</button>
        </form>}

        {role === 'admin' && <section className="mt-6 grid gap-5 rounded-2xl border border-[#e3e8e1] bg-white p-5 lg:grid-cols-2">
          <div><h2 className="text-xl font-bold">Workspace access</h2><form onSubmit={renameActiveWorkspace} className="mt-3 flex gap-2"><input aria-label="Workspace name" value={rename} onChange={(event) => setRename(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-[#dce3dc] px-3 py-2" /><button className="rounded-lg border px-3 py-2 text-sm font-semibold">Rename</button></form><div className="mt-2 flex gap-2"><button onClick={() => void archiveActiveWorkspace()} className="rounded-lg border px-3 py-2 text-sm">Archive</button><button onClick={() => void deleteActiveWorkspace()} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700">Delete workspace</button></div>
            <form onSubmit={addMember} className="mt-4 flex flex-wrap gap-2"><input type="email" required aria-label="Member email" placeholder="Existing account email" value={memberEmail} onChange={(event) => setMemberEmail(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-[#dce3dc] px-3 py-2" /><select aria-label="Member role" value={memberRole} onChange={(event) => setMemberRole(event.target.value)} className="rounded-lg border px-2">{roles.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><button disabled={busy} className="rounded-lg bg-[#25483d] px-3 py-2 text-sm font-semibold text-white">Assign access</button></form>
            <ul className="mt-3 divide-y">{members.map((member) => <li key={member.id} className="flex items-center justify-between gap-2 py-2 text-sm">{member.name} · {member.email} <span className="font-semibold">({member.role})</span><button onClick={() => void removeMember(member.id)} className="text-red-700 underline">Remove</button></li>)}</ul>
          </div>
          <div><h2 className="text-xl font-bold">Roles and module access</h2><form onSubmit={saveRole} className="mt-3"><input required aria-label="New role name" value={roleName} onChange={(event) => setRoleName(event.target.value)} placeholder="Custom role name" className="w-full rounded-lg border border-[#dce3dc] px-3 py-2" /><div className="mt-2 grid grid-cols-2 gap-2">{modules.map((item) => <label key={item} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={roleModules.includes(item)} onChange={() => setRoleModules((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item])} />{item}</label>)}</div><button disabled={busy} className="mt-3 rounded-lg bg-[#25483d] px-3 py-2 text-sm font-semibold text-white">Create role</button></form>
            <ul className="mt-3 divide-y">{roles.map((item) => <li key={item.id} className="py-3 text-sm"><div className="flex items-center justify-between gap-2">{item.system ? <b>{item.name} · built-in</b> : <input aria-label={`Name for ${item.name} role`} value={roleDraftNames[item.id] || item.name} onChange={(event) => setRoleDraftNames((state) => ({ ...state, [item.id]: event.target.value }))} className="rounded border px-2 py-1 font-semibold" />}<div className="flex gap-3">{item.name !== 'admin' && <button onClick={() => void saveRoleAccess(item)} className="font-semibold text-[#315e4b] underline">Save role</button>}{!item.system && <button onClick={() => void removeRole(item.id)} className="text-red-700 underline">Delete</button>}</div></div><div className="mt-2 grid grid-cols-2 gap-2">{modules.map((module) => <label key={module} className="flex items-center gap-2 text-xs"><input type="checkbox" disabled={item.name === 'admin'} checked={item.name === 'admin' || (roleDrafts[item.id] || []).includes(module)} onChange={() => setRoleDrafts((state) => ({ ...state, [item.id]: (state[item.id] || []).includes(module) ? state[item.id].filter((value) => value !== module) : [...(state[item.id] || []), module] }))} />{module}</label>)}</div></li>)}</ul>
          </div>
        </section>}

        <section className="mt-6 rounded-2xl border border-[#e3e8e1] bg-white p-5"><h2 className="text-xl font-bold">Account and sessions</h2><div className="mt-3 flex flex-wrap gap-3"><form onSubmit={saveProfileName} className="flex gap-2"><input required minLength={2} maxLength={120} aria-label="Your display name" value={profileName} onChange={(event) => setProfileName(event.target.value)} placeholder={session?.name || 'Display name'} className="rounded-lg border border-[#dce3dc] px-3 py-2" /><button className="rounded-lg border px-3 py-2 text-sm font-semibold">Update profile</button></form><button onClick={() => void revokeSessions()} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700">Sign out other sessions</button></div></section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
          {canUse('decisions') ? <form onSubmit={createDecision} className="h-fit rounded-2xl border border-[#e3e8e1] bg-white p-5">
            <h2 className="text-xl font-bold">Capture a decision</h2>
            <label className="mt-4 block text-sm font-semibold" htmlFor="decision-title">Decision title</label>
            <input id="decision-title" required maxLength={500} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-lg border border-[#dce3dc] px-3 py-2" />
            <label className="mt-4 block text-sm font-semibold" htmlFor="decision-problem">Problem or opportunity</label>
            <textarea id="decision-problem" required value={problem} onChange={(event) => setProblem(event.target.value)} rows={4} className="mt-1 w-full rounded-lg border border-[#dce3dc] px-3 py-2" />
            <label className="mt-4 block text-sm font-semibold" htmlFor="decision-context">Business context</label><textarea id="decision-context" value={decisionContext} onChange={(event) => setDecisionContext(event.target.value)} rows={3} className="mt-1 w-full rounded-lg border border-[#dce3dc] px-3 py-2" />
            <label className="mt-4 block text-sm font-semibold" htmlFor="decision-alternatives">Alternatives · one per line</label><textarea id="decision-alternatives" value={alternatives} onChange={(event) => setAlternatives(event.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-[#dce3dc] px-3 py-2" />
            <label className="mt-4 block text-sm font-semibold" htmlFor="decision-recommendation">Recommendation</label><textarea id="decision-recommendation" value={recommendation} onChange={(event) => setRecommendation(event.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-[#dce3dc] px-3 py-2" />
            <label className="mt-4 block text-sm font-semibold" htmlFor="decision-assumptions">Assumptions · one per line</label><textarea id="decision-assumptions" value={assumptions} onChange={(event) => setAssumptions(event.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-[#dce3dc] px-3 py-2" />
            <label className="mt-4 block text-sm font-semibold" htmlFor="decision-risks">Risks · one per line</label><textarea id="decision-risks" value={risks} onChange={(event) => setRisks(event.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-[#dce3dc] px-3 py-2" />
            <button disabled={busy} className="mt-4 w-full rounded-xl bg-[#25483d] px-4 py-3 font-bold text-white">Create decision trail</button>
          </form> : <section className="h-fit rounded-2xl border border-[#e3e8e1] bg-white p-5"><h2 className="text-xl font-bold">Decision access</h2><p className="mt-2 text-sm text-[#68716e]">Your workspace role does not include decision management.</p></section>}
          {canUse('decisions') && <section className="rounded-2xl border border-[#e3e8e1] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Decision trail</h2><input aria-label="Search decisions" value={decisionSearch} onChange={(event) => setDecisionSearch(event.target.value)} placeholder="Search decisions" className="rounded-lg border border-[#dce3dc] px-3 py-2 text-sm" /></div>
            <div className="mt-4 space-y-3">
              {decisions.filter((item) => `${item.title} ${item.problem}`.toLocaleLowerCase().includes(decisionSearch.toLocaleLowerCase())).map((decision) => <article key={decision.id} className="rounded-xl border border-[#e6e9e4] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-bold">{decision.title}</h3><p className="mt-1 text-sm text-[#68716e]">{decision.problem}</p></div><span className="rounded-full bg-[#edf3ee] px-3 py-1 text-xs font-semibold">{decision.status.replaceAll('_', ' ')}</span></div>
                {!!decision.alternatives?.length && <p className="mt-2 text-sm"><b>Alternatives:</b> {decision.alternatives.join(' · ')}</p>}
                {decision.recommendation && <p className="mt-2 text-sm"><b>Recommendation:</b> {decision.recommendation}</p>}
                <p className="mt-3 text-xs font-semibold text-[#547c68]">Stage {decision.currentStage} · {stages[decision.currentStage - 1]}</p>
                <button onClick={() => void addEvidence(decision)} className="mt-2 text-sm font-semibold text-[#315e4b] underline">Attach evidence</button>
                {!!decision.trail?.length && <ol className="mt-3 space-y-2 border-l-2 border-[#dce7e1] pl-4">{decision.trail.map((entry) => <li key={entry.id} className="text-xs leading-5"><b>Stage {entry.stage} · {stages[entry.stage - 1]}</b> · {entry.status.replaceAll('_', ' ')}<p>{entry.summary}</p><time className="text-[#79827d]">{new Date(entry.createdAt).toLocaleString()}</time></li>)}</ol>}
                {!!decision.evidence?.length && <details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold">Evidence ({decision.evidence.length})</summary><ul className="mt-2 space-y-2">{decision.evidence.map((item) => <li key={item.id}><b>{item.title}</b>{item.sourceDate ? ` · ${new Date(item.sourceDate).toLocaleDateString()}` : ''}{item.url && <> · <a href={item.url} target="_blank" rel="noreferrer" className="underline">source</a></>}<p className="text-[#68716e]">{item.excerpt}</p></li>)}</ul></details>}
                {['draft', 'rejected'].includes(decision.status) && decision.currentStage === 4 && <button disabled={busy} onClick={() => void submitDecision(decision.id)} className="mt-3 rounded-lg border border-[#b7c8bc] px-3 py-2 text-sm font-semibold">Submit for review</button>}
                {decision.status === 'under_review' && role && ['admin', 'manager'].includes(role) && <div className="mt-3 flex gap-2"><button disabled={busy} onClick={() => void approve(decision.id, 'approved')} className="rounded-lg bg-[#25483d] px-3 py-2 text-sm font-semibold text-white">Approve</button><button disabled={busy} onClick={() => void approve(decision.id, 'rejected')} className="rounded-lg border border-[#b7c8bc] px-3 py-2 text-sm font-semibold">Reject</button></div>}
                {decision.status !== 'under_review' && decision.currentStage < 6 && <div className="mt-3 flex gap-2"><button disabled={busy || (decision.currentStage === 4 && decision.status !== 'approved')} onClick={() => void advanceDecision(decision)} className="rounded-lg border border-[#b7c8bc] px-3 py-2 text-sm font-semibold">Record next stage</button>{['approved', 'executing'].includes(decision.status) && <button onClick={() => void createTask(decision)} className="rounded-lg border border-[#b7c8bc] px-3 py-2 text-sm">Add execution task</button>}</div>}
                {!!decision.tasks?.length && <ul className="mt-3 space-y-2 border-t pt-3">{decision.tasks.map((task) => <li key={task.id} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{task.title} · {task.status.replaceAll('_', ' ')}{task.dueAt ? ` · due ${new Date(task.dueAt).toLocaleDateString()}` : ''}</span>{task.status !== 'completed' && <button onClick={() => void updateTask(decision.id, task.id, task.status === 'todo' ? 'in_progress' : 'completed')} className="text-[#315e4b] underline">{task.status === 'todo' ? 'Start task' : 'Complete task'}</button>}</li>)}</ul>}
                <a className="mt-3 inline-block text-sm font-semibold text-[#315e4b] underline" href={`${process.env.NEXT_PUBLIC_API_BASE_URL || 'https://spirit-backend-g9jn.vercel.app'}/api/decisions/${decision.id}/export?format=json`} target="_blank" rel="noreferrer">Export decision JSON</a>
              </article>)}
              {!decisions.length && <p className="rounded-xl bg-[#f8faf7] p-5 text-sm text-[#68716e]">No decisions yet. Create one to start a timestamped six-stage trail.</p>}
            </div>
          </section>}
        </div>
        <section className="mt-6 rounded-2xl border border-[#e3e8e1] bg-white p-5"><h2 className="text-xl font-bold">Recent workspace activity</h2><ul className="mt-3 divide-y divide-[#edf0eb]">{dashboard?.recentActivity.map((event) => <li key={event.id} className="py-3 text-sm"><span className="font-semibold">{event.actor.name}</span> · {event.action.replaceAll('.', ' ')} <time className="ml-2 text-[#79827d]">{new Date(event.createdAt).toLocaleString()}</time></li>)}</ul></section>
        <section className="mt-6 rounded-2xl border border-[#e3e8e1] bg-white p-5"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">Notifications</h2><button type="button" onClick={() => void downloadWorkspaceExport()} className="text-sm font-semibold text-[#315e4b] underline">Download workspace backup (JSON)</button></div><ul className="mt-3 divide-y divide-[#edf0eb]">{notifications.map((item) => <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm"><span><b>{item.title}</b> · {item.message}</span>{!item.readAt && <button onClick={() => void readNotification(item.id)} className="text-[#315e4b] underline">Mark read</button>}</li>)}</ul>{notifications.length === 0 && <p className="mt-2 text-sm text-[#68716e]">No notifications.</p>}</section>
      </div>
    </main></>
  );
}
