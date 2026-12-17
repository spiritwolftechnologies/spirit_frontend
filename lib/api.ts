import { store } from './storage';

// Change via .env.local (NEXT_PUBLIC_API_BASE_URL) when the API is deployed elsewhere.
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

export const ROUTES = {
  login: '/api/auth/login',
  signup: '/api/auth/register',
  verify: '/api/auth/verify-email',
  resend: '/api/auth/verification/resend',
  forgot: '/api/auth/forgot-password',
  reset: '/api/auth/reset-password',
  me: '/api/auth/me',
  logout: '/api/auth/logout',
  google: '/api/auth/google',
  onboarding: '/api/onboarding',
  analysis: '/api/analysis',
  history: '/api/analysis/history',
  workspaces: '/api/workspaces',
  dashboard: '/api/dashboard',
  decisions: '/api/decisions',
} as const;

export class ApiError extends Error {
  status?: number;
  server = '';
  body: unknown = null;
  net = false;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Json = any;

async function http<T = Json>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  const token = store.get<string>('sw.token');
  if (body != null) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const workspaceId = store.get<string>('sw.workspaceId');
  if (workspaceId) headers['X-Workspace-Id'] = workspaceId;

  let res: Response;
  try {
    res = await fetch(API_BASE + path, {
      method,
      headers,
      credentials: 'include',
      body: body != null ? JSON.stringify(body) : undefined,
    });
  } catch {
    const err = new ApiError(
      `Can’t reach the server. Most likely the API isn’t allowing this page’s origin (${location.origin}) with CORS, or the server is down.`,
    );
    err.net = true;
    throw err;
  }

  const txt = await res.text();
  let data: Json = null;
  try {
    data = txt ? JSON.parse(txt) : null;
  } catch {}

  if (!res.ok) {
    const m = data && (data.message || data.error || (data.errors?.[0] && (data.errors[0].message || data.errors[0])));
    const server = typeof m === 'string' ? m : '';
    const err = new ApiError(server || `Request failed (${res.status}).`);
    err.status = res.status;
    err.server = server;
    err.body = data;
    console.warn('Server responded', res.status, method, API_BASE + path, data);
    throw err;
  }
  return data as T;
}

// If a route 404s/405s, try common alternatives and remember the one that works.
const ALT = {
  login: ['/api/auth/login', '/auth/login', '/api/login', '/login', '/api/users/login', '/api/user/login', '/api/v1/auth/login', '/api/auth/signin'],
  forgot: ['/api/auth/forgot-password', '/api/auth/forgot', '/auth/forgot-password', '/api/forgot-password', '/forgot-password'],
  reset: ['/api/auth/reset-password', '/auth/reset-password', '/api/reset-password', '/reset-password'],
} as const;
type AltKey = keyof typeof ALT;

async function call<T = Json>(key: AltKey, method: string, body?: unknown): Promise<T> {
  const saved = store.get<Record<string, string>>('sw.routes') ?? {};
  const first = saved[key] || ROUTES[key];
  const list = [first, ...ALT[key].filter((x) => x !== first)];
  for (let i = 0; i < list.length; i++) {
    try {
      const r = await http<T>(method, list[i], body);
      if (saved[key] !== list[i]) {
        saved[key] = list[i];
        store.set('sw.routes', saved);
      }
      return r;
    } catch (e) {
      const err = e as ApiError;
      if ((err.status === 404 || err.status === 405) && i < list.length - 1) continue;
      throw err;
    }
  }
  throw new ApiError('Request failed.');
}

export interface OnboardingPayload {
  businessName: string;
  industry: string;
  businessModel: string;
  products: string;
  stage: string;
  description: string;
  targetCustomerProfile: string;
  customerTypes: string[];
  geographicMarkets: string[];
  averageDealSize: string;
  salesMotion: string;
  competitors: string[];
  pricingModel: string;
  competitiveMoats: string[];
  pricingFriction: string;
  quarterlyGoals: string[];
  biggestObstacle: string;
  businessInquiry: string;
  planningHorizon: string;
  monthlyRevenue: string;
  monthlyCosts: string;
}

export interface AnalysisPayload {
  decision: string;
  details: string;
  context: string;
  externalResearch: boolean;
}

export interface AnalysisReport {
  executiveSummary?: string;
  recommendation?: string;
  confidence?: 'low' | 'medium' | 'high';
  keyConsiderations?: string[];
  nextSteps?: string[];
  assumptions?: string[];
  risks?: string[];
  externalResearch?: boolean;
  sources?: { title: string; url: string; content: string; publishedDate: string | null }[];
  internalEvidence?: { documentId: string; fileName: string; excerpt: string }[];
  facts?: string[];
  calculations?: string[];
  hypotheses?: string[];
  scenarios?: { bestCase?: string; baseCase?: string; worstCase?: string };
}

export interface AnalysisRecord {
  id: string;
  decision: string;
  report: AnalysisReport;
  createdAt: string;
}

export interface CreateAnalysisResponse {
  analysis: AnalysisRecord;
}

export interface AnalysisHistoryResponse {
  analyses: AnalysisRecord[];
}

export const api = {
  async login(email: string, password: string): Promise<Json> {
    try {
      return await call('login', 'POST', { email, password });
    } catch (e) {
      const er = e as ApiError;
      // Some backends expect "username" instead of "email".
      if ((er.status === 400 || er.status === 422) && /username/i.test(er.message)) {
        return call('login', 'POST', { username: email, password });
      }
      throw e;
    }
  },
  signup: (o: { name: string; email: string; password: string }) => http('POST', ROUTES.signup, o),
  verifyEmail: (email: string, code: string) => http('POST', ROUTES.verify, { email, code }),
  resendCode: (email: string) => http('POST', ROUTES.resend, { email }),
  requestReset: (email: string) => call('forgot', 'POST', { email }),
  resetPassword: (token: string, password: string) => call('reset', 'POST', { token, password }),
  me: () => http('GET', ROUTES.me),
  logout: () => http('POST', ROUTES.logout).catch(() => {}),
  getOnboarding: () => http('GET', ROUTES.onboarding),
  saveOnboarding: (onboarding: OnboardingPayload) => http('POST', ROUTES.onboarding, { onboarding }),
  updateOnboarding: (onboarding: OnboardingPayload) => http('PUT', ROUTES.onboarding, { onboarding }),
  createAnalysis: (payload: AnalysisPayload) => http<CreateAnalysisResponse>('POST', ROUTES.analysis, payload),
  getAnalysisHistory: () => http<AnalysisHistoryResponse>('GET', ROUTES.history),
  getWorkspaces: () => http<{ workspaces: WorkspaceRecord[] }>('GET', ROUTES.workspaces),
  createWorkspace: (name: string) => http<{ workspace: WorkspaceRecord }>('POST', ROUTES.workspaces, { name }),
  getDashboard: () => http<DashboardResponse>('GET', ROUTES.dashboard),
  getBusinessDNA: () => http<BusinessDNAResponse>('GET', `${ROUTES.workspaces}/current/dna`),
  getDecisions: () => http<{ decisions: DecisionRecord[]; stages: string[] }>('GET', ROUTES.decisions),
  createDecision: (payload: Pick<DecisionRecord, 'title' | 'problem'> & Partial<DecisionRecord>) => http<{ decision: DecisionRecord }>('POST', ROUTES.decisions, payload),
  submitDecision: (id: string) => http<{ decision: DecisionRecord }>('POST', `${ROUTES.decisions}/${id}/submit`, {}),
  approveDecision: (id: string, action: 'approved' | 'rejected', note: string) => http<{ decision: DecisionRecord }>('POST', `${ROUTES.decisions}/${id}/approval`, { action, note }),
  getRoles: () => http<{ modules: string[]; roles: WorkspaceRoleRecord[] }>('GET', `${ROUTES.workspaces}/current/roles`),
  createRole: (name: string, modules: string[]) => http<{ role: WorkspaceRoleRecord }>('POST', `${ROUTES.workspaces}/current/roles`, { name, modules }),
  deleteRole: (id: string) => http('DELETE', `${ROUTES.workspaces}/current/roles/${id}`),
  updateRole: (id: string, name: string, modules: string[]) => http<{ role: WorkspaceRoleRecord }>('PATCH', `${ROUTES.workspaces}/current/roles/${id}`, { name, modules }),
  getMembers: () => http<{ members: WorkspaceMemberRecord[] }>('GET', `${ROUTES.workspaces}/current/members`),
  addMember: (email: string, roleId: string) => http('POST', `${ROUTES.workspaces}/current/members`, { email, roleId }),
  removeMember: (id: string) => http('DELETE', `${ROUTES.workspaces}/current/members/${id}`),
  renameWorkspace: (name: string) => http('PATCH', `${ROUTES.workspaces}/current`, { name }),
  restoreWorkspace: (id: string) => http('POST', `${ROUTES.workspaces}/${id}/restore`, {}),
  archiveWorkspace: () => http('POST', `${ROUTES.workspaces}/current/archive`, {}),
  deleteWorkspace: () => http('DELETE', `${ROUTES.workspaces}/current`),
  updateProfile: (name: string) => http<{ user: { id: string; name: string; email: string } }>('PATCH', ROUTES.me, { name }),
  revokeOtherSessions: () => http<{ revoked: number }>('POST', '/api/auth/sessions/revoke-others', {}),
  advanceDecision: (id: string, stage: number, summary: string) => http<{ decision: DecisionRecord }>('POST', `${ROUTES.decisions}/${id}/stage`, { stage, summary }),
  createTask: (id: string, title: string, ownerId?: string, dueAt?: string) => http('POST', `${ROUTES.decisions}/${id}/tasks`, { title, ...(ownerId ? { ownerId } : {}), ...(dueAt ? { dueAt } : {}) }),
  updateTask: (decisionId: string, taskId: string, status: string) => http('PATCH', `${ROUTES.decisions}/${decisionId}/tasks/${taskId}`, { status }),
  addDecisionEvidence: (decisionId: string, evidence: { kind: string; title: string; url?: string; excerpt?: string; sourceDate?: string }) => http('POST', `${ROUTES.decisions}/${decisionId}/evidence`, evidence),
  calculateScenarios: (input: { monthlyRevenue: number; monthlyCosts: number; months: number; bestGrowthPct: number; baseGrowthPct: number; worstGrowthPct: number; costGrowthPct: number }) => http<ScenarioResult>('POST', '/api/analysis/scenarios', input),
  getNotifications: () => http<{ notifications: NotificationRecord[] }>('GET', `${ROUTES.workspaces}/current/notifications`),
  markNotificationRead: (id: string) => http('PATCH', `${ROUTES.workspaces}/current/notifications/${id}/read`, {}),
  async exportWorkspace(): Promise<void> {
    const headers: Record<string, string> = {};
    const token = store.get<string>('sw.token');
    const workspaceId = store.get<string>('sw.workspaceId');
    if (token) headers.Authorization = `Bearer ${token}`;
    if (workspaceId) headers['X-Workspace-Id'] = workspaceId;
    const response = await fetch(`${API_BASE}${ROUTES.workspaces}/current/export`, { headers, credentials: 'include' });
    if (!response.ok) { const data = await response.json().catch(() => ({})); throw new ApiError(data.error || `Export failed (${response.status}).`); }
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement('a'); link.href = url; link.download = 'atlas-workspace-backup.json'; link.click(); URL.revokeObjectURL(url);
  },
  getDocuments: () => http<{ documents: KnowledgeDocumentRecord[] }>('GET', '/api/files/documents'),
  searchDocuments: (query: string) => http<{ results: { id: string; fileName: string; excerpt: string; createdAt: string }[] }>('GET', `/api/files/documents/search?q=${encodeURIComponent(query)}`),
  deleteDocument: (id: string) => http('DELETE', `/api/files/documents/${id}`),
  async uploadDocument(file: File): Promise<{ document: KnowledgeDocumentRecord }> {
    const headers: Record<string, string> = {};
    const token = store.get<string>('sw.token');
    const workspaceId = store.get<string>('sw.workspaceId');
    if (token) headers.Authorization = `Bearer ${token}`;
    if (workspaceId) headers['X-Workspace-Id'] = workspaceId;
    const body = new FormData(); body.append('file', file);
    const response = await fetch(API_BASE + '/api/files/documents', { method: 'POST', headers, credentials: 'include', body });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new ApiError(data.error || `Upload failed (${response.status}).`);
    return data;
  },
};

export interface WorkspaceRecord { id: string; name: string; status: string; role?: string; modules?: string[]; }
export interface DecisionTaskRecord { id: string; title: string; status: string; ownerId: string | null; dueAt: string | null; }
export interface DecisionTrailRecord { id: string; stage: number; status: string; summary: string; createdAt: string; evidence?: unknown[]; }
export interface DecisionEvidenceRecord { id: string; kind: string; title: string; url: string | null; excerpt: string; sourceDate: string | null; }
export interface DecisionRecord { id: string; title: string; problem: string; context?: string; alternatives?: string[]; recommendation?: string; assumptions?: string[]; risks?: string[]; status: string; currentStage: number; createdAt: string; trail?: DecisionTrailRecord[]; tasks?: DecisionTaskRecord[]; evidence?: DecisionEvidenceRecord[]; }
export interface DashboardResponse { workspace: { id: string; name: string }; metrics: Record<string, number>; recentActivity: { id: string; action: string; createdAt: string; actor: { name: string } }[]; }
export interface BusinessDNAResponse { businessDNA: { profile: Record<string, unknown>; missingFields: string[]; conflicts: { field: string; profileValue: string; sourceValue: string; fileName: string; status: string }[]; documentCount: number; updatedAt: string; }; }
export interface WorkspaceRoleRecord { id: string; name: string; system: boolean; permissions: { modules: string[] }; }
export interface WorkspaceMemberRecord { id: string; name: string; email: string; role: string; roleId: string; joinedAt: string; }
export interface KnowledgeDocumentRecord { id: string; fileName: string; mimeType?: string; characters?: number; createdAt: string; }
export interface ScenarioResult { scenarios: Record<'bestCase' | 'baseCase' | 'worstCase', { monthlyRevenue: number; monthlyCosts: number; monthlyProfit: number }>; methodology: string; assumptions: string[]; }
export interface NotificationRecord { id: string; title: string; message: string; readAt: string | null; createdAt: string; }

export function authErrorMessage(e: ApiError): { text: string; note: string } {
  const text =
    e.status === 401
      ? e.server || 'Incorrect email or password.'
      : e.status === 409
        ? 'An account with this email already exists.'
        : e.status === 404
          ? 'The server has no matching route for this action, so this app’s API routes don’t match your backend yet.'
          : e.message;
  const showNote = e.net || e.status === 404 || (e.status ?? 0) >= 500;
  return { text, note: showNote ? 'Please check that the ATLAS server is running and try again.' : '' };
}

export function startGoogleSocial(): void {
  window.location.href = API_BASE + ROUTES.google;
}
