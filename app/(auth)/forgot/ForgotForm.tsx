'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { api, type ApiError } from '@/lib/api';
import { focusId, validateEmail } from '@/lib/validation';
import TextField from '@/components/TextField';
import { ui } from '@/lib/ui';

export default function ForgotForm() {
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [sentErr, setSentErr] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('email');
    if (q) setEmail(q);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  function startCooldown() {
    if (timer.current) clearInterval(timer.current);
    let n = 30;
    setCooldown(n);
    timer.current = setInterval(() => {
      n--;
      setCooldown(n);
      if (n <= 0 && timer.current) clearInterval(timer.current);
    }, 1000);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const m = validateEmail(email);
    setErr(m);
    if (m) return focusId('f-email');
    setBusy(true);
    try {
      await api.requestReset(email.trim());
      setSent(true);
      setSentErr('');
      startCooldown();
    } catch (e2) {
      setErr((e2 as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setSentErr('');
    startCooldown();
    try {
      await api.requestReset(email.trim());
    } catch (e) {
      if (timer.current) clearInterval(timer.current);
      setCooldown(0);
      setSentErr((e as ApiError).message);
    }
  }

  function changeEmail() {
    if (timer.current) clearInterval(timer.current);
    setCooldown(0);
    setSent(false);
    setTimeout(() => focusId('f-email'), 0);
  }

  return (
    <section className={ui.view} aria-labelledby="h-forgot">
      <Link className="mb-6 inline-block text-sm font-semibold text-muted no-underline hover:text-ink" href="/login">← Back to log in</Link>
      {!sent ? (
        <div>
          <h2 id="h-forgot" className={ui.h2}>Forgot your password?</h2>
          <p className={ui.sub}>Enter the email you signed up with and we’ll send you a link to reset your password.</p>
          <form onSubmit={onSubmit} noValidate>
            <TextField id="f-email" label="Email" type="email" autoComplete="email" placeholder="you@example.com"
              value={email} onChange={setEmail} error={err}
              onBlur={() => email && setErr(validateEmail(email))} />
            <button type="submit" className={ui.btnPrimary} disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
          </form>
        </div>
      ) : (
        <div className="py-6 text-center" aria-live="polite">
          <div className="mx-auto mb-5 grid size-14 place-items-center rounded-full bg-ok text-[28px] text-surface" aria-hidden="true">✉</div>
          <h2 className={ui.h2}>Check your email</h2>
          <p className={ui.sub}>If an account exists for <b>{email.trim()}</b>, we’ve sent a link to reset your password. It expires in 15 minutes.</p>
          <div className="mt-5 grid gap-3">
            <button type="button" className={ui.btn} onClick={resend} disabled={cooldown > 0}>
              {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend email'}
            </button>
          </div>
          <div className={ui.err} role="alert">{sentErr}</div>
          <p className="mt-5 text-[13px] text-muted">
            Can’t find it? Check your spam folder, or <button type="button" className={ui.link + ' text-ink'} onClick={changeEmail}>use a different email</button>.
          </p>
        </div>
      )}
    </section>
  );
}
