'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { api, type ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import TextField from '@/components/TextField';
import { ui } from '@/lib/ui';

export default function VerifyForm() {
  const { authDone } = useAuth();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeErr, setCodeErr] = useState('');
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    setEmail(sessionStorage.getItem('atlas.pending-email') ?? '');
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const c = code.trim();
    const err = /^\d{6}$/.test(c) ? '' : 'Enter the 6-digit code from your email.';
    setCodeErr(err);
    if (err) return;
    setBusy(true);
    setMsg('');
    setOk(false);
    try {
      const res = await api.verifyEmail(email, c);
      sessionStorage.removeItem('atlas.pending-email');
      await authDone(res, email);
    } catch (e2) {
      setMsg((e2 as ApiError).message || 'Email verification failed.');
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (!email) {
      setMsg('Please sign up again to request a code.');
      return;
    }
    setResending(true);
    setOk(false);
    setMsg('');
    try {
      await api.resendCode(email);
      setOk(true);
      setMsg('A new verification code has been sent.');
    } catch (e) {
      setMsg((e as ApiError).message || 'Could not resend the code.');
    } finally {
      setResending(false);
    }
  }

  return (
    <section className={ui.view} aria-labelledby="h-verify">
      <Link className="mb-6 inline-block text-sm font-semibold text-muted no-underline hover:text-ink" href="/signup">← Back to sign up</Link>
      <h2 id="h-verify" className={ui.h2}>Verify your email</h2>
      <p className={ui.sub}>Enter the 6-digit code sent to <b>{email}</b>. The code expires after 5 minutes.</p>
      <form onSubmit={onSubmit} noValidate>
        <TextField id="v-code" label="Verification code" type="text" inputMode="numeric" autoComplete="one-time-code"
          maxLength={6} pattern="[0-9]{6}" placeholder="123456" value={code} onChange={setCode} error={codeErr} />
        <div className={ok ? 'mb-2 text-[13px] text-ok' : ui.errForm} role="alert">{msg}</div>
        <button type="submit" className={ui.btnPrimary} disabled={busy}>{busy ? 'Verifying…' : 'Verify email'}</button>
        <button type="button" className={ui.btn + ' mt-2.5'} onClick={resend} disabled={resending}>
          {resending ? 'Sending…' : 'Resend code'}
        </button>
      </form>
    </section>
  );
}
