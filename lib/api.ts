import { store } from './storage';

// Change via .env.local (NEXT_PUBLIC_API_BASE_URL) when the API is deployed elsewhere.
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'https://spirit-backend-g9jn.vercel.app';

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
  createAnalysis: (payload: AnalysisPayload) => http<CreateAnalysisResponse>('POST', ROUTES.analysis, payload),
  getAnalysisHistory: () => http<AnalysisHistoryResponse>('GET', ROUTES.history),
};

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
