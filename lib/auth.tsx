'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api, type ApiError, type Json } from './api';
import { store } from './storage';

export interface Session {
  name: string;
  email: string;
}

interface AuthCtx {
  session: Session | null;
  ready: boolean;
  /** One-off message to show on the next login/onboarding screen (e.g. failed social sign-in). */
  notice: string;
  setNotice: (m: string) => void;
  authDone: (res: Json, email: string, fallbackName?: string) => Promise<void>;
  logout: () => Promise<void>;
  endSession: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function useAuth(): AuthCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used inside <AuthProvider>');
  return c;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState('');
  const started = useRef(false);

  const clear = useCallback(() => {
    setSession(null);
    store.del('sw.session');
    store.del('sw.token');
  }, []);

  const endSession = useCallback(() => {
    clear();
    router.replace('/login');
  }, [clear, router]);

  // After any successful authentication: onboarding done -> analysis, otherwise onboarding.
  const afterAuthentication = useCallback(async () => {
    try {
      const { workspaces } = await api.getWorkspaces();
      let workspaceId = store.get<string>('sw.workspaceId');
      if (!workspaceId || !workspaces.some((workspace) => workspace.id === workspaceId && workspace.status === 'active')) {
        const active = workspaces.find((workspace) => workspace.status === 'active');
        if (active) workspaceId = active.id;
        else if (workspaces.length) {
          workspaceId = workspaces[0].id;
          await api.restoreWorkspace(workspaceId);
        } else workspaceId = (await api.createWorkspace('My Business')).workspace.id;
        store.set('sw.workspaceId', workspaceId);
      }
      const data = await api.getOnboarding();
      router.replace(data?.completed ? '/analysis' : '/onboarding');
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 401) {
        endSession();
        return;
      }
      setNotice('Could not load your onboarding status: ' + err.message);
      router.replace('/onboarding');
    }
  }, [router, endSession]);

  const signIn = useCallback(
    async (name: string, email: string) => {
      const s = { name: name || 'there', email };
      setSession(s);
      store.set('sw.session', s);
      await afterAuthentication();
    },
    [afterAuthentication],
  );

  const authDone = useCallback(
    async (res: Json, email: string, fallbackName?: string) => {
      const r = res || {};
      const tk = r.token || r.accessToken || r.access_token || r.data?.token;
      if (tk) store.set('sw.token', tk);
      const u = r.user || r.data?.user || {};
      const derived = email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c: string) => c.toUpperCase());
      await signIn(u.name || fallbackName || derived, u.email || email);
    },
    [signIn],
  );

  const logout = useCallback(async () => {
    await api.logout();
    clear();
    router.replace('/');
  }, [clear, router]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const qs = new URLSearchParams(window.location.search);
    const path = window.location.pathname;
    const verified = qs.get('verified');
    const resetTok = qs.get('token');
    const authToken = qs.get('auth_token');

    // Returning from the emailed verification link
    if (verified !== null) router.replace('/login?verified=1');
    // Returning from the emailed reset link (when the backend links to the site root)
    if (resetTok && path !== '/reset') router.replace(`/reset?token=${encodeURIComponent(resetTok)}`);
    // Returning from a backend-handled social login
    if (authToken) {
      store.set('sw.token', authToken);
      window.history.replaceState(null, '', '/login');
    }

    (async () => {
      try {
        // Ask the backend whether a session exists: works for Bearer tokens and HttpOnly cookies.
        const r = await api.me();
        const u: Json = r?.user ?? r?.data?.user ?? r?.data ?? r ?? {};
        if (!u || (!u.email && !store.get('sw.token'))) {
          clear();
          setReady(true);
          return;
        }
        const prev = store.get<Session>('sw.session');
        const s = { name: u.name || prev?.name || 'there', email: u.email || prev?.email || '' };
        setSession(s);
        store.set('sw.session', s);
        setReady(true);
        // Preserve the route a signed-in user explicitly opened. Onboarding
        // routing happens after a new sign-in, not after every page reload.
      } catch (e) {
        const err = e as ApiError;
        setSession(null);
        store.del('sw.session');
        if (err.status === 401 || err.status === 403 || authToken) store.del('sw.token');
        if (authToken) setNotice('Social sign-in failed. Please try again.');
        setReady(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Ctx.Provider value={{ session, ready, notice, setNotice, authDone, logout, endSession }}>{children}</Ctx.Provider>
  );
}
