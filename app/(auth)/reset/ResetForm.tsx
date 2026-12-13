'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, type ApiError } from '@/lib/api';
import { confirmError, focusId, validateNewPassword } from '@/lib/validation';
import PasswordField from '@/components/PasswordField';
import StrengthMeter from '@/components/StrengthMeter';
import { ui } from '@/lib/ui';

export default function ResetForm() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [errs, setErrs] = useState<{ pw?: string; pw2?: string }>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get('token'));
    setChecked(true);
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = { pw: validateNewPassword(pw), pw2: confirmError(pw, pw2) };
    setErrs(next);
    if (next.pw) return focusId('r-pw');
    if (next.pw2) return focusId('r-pw2');
    if (!token) return;
    setBusy(true);
    try {
      await api.resetPassword(token, pw);
      setToken(null); // single use
      setDone(true);
    } catch (err) {
      setErrs({ pw: (err as ApiError).message });
    } finally {
      setBusy(false);
    }
  }

  if (!checked) return null;

  if (done) {
    return (
      <section className={ui.view + ' py-6 text-center'} aria-live="polite">
        <div className="mx-auto mb-5 grid size-14 place-items-center rounded-full bg-ok text-[28px] text-surface" aria-hidden="true">✓</div>
        <h2 className={ui.h2}>Password updated</h2>
        <p className={ui.sub}>Your password has been updated. Log in with your new password.</p>
        <button type="button" className={ui.btn} onClick={() => router.push('/login')}>Back to start</button>
      </section>
    );
  }

  if (!token) {
    return (
      <section className={ui.view}>
        <h2 className={ui.h2}>This link has expired</h2>
        <p className={ui.sub}>Reset links work once and expire after 15 minutes. Request a new one to continue.</p>
        <Link className={ui.btnPrimary} href="/forgot">Request a new link</Link>
      </section>
    );
  }

  return (
    <section className={ui.view} aria-labelledby="h-reset">
      <h2 id="h-reset" className={ui.h2}>Set a new password</h2>
      <p className={ui.sub}>Choose a strong password you haven’t used before.</p>
      <form onSubmit={onSubmit} noValidate>
        <PasswordField id="r-pw" label="New password" autoComplete="new-password" placeholder="At least 8 characters"
          value={pw} onChange={setPw} error={errs.pw} describedBy="r-hint">
          <StrengthMeter password={pw} hintId="r-hint" />
        </PasswordField>
        <PasswordField id="r-pw2" label="Confirm new password" autoComplete="new-password" placeholder="Re-enter your password"
          value={pw2}
          onChange={(v) => {
            setPw2(v);
            if (v) setErrs((s) => ({ ...s, pw2: v !== pw ? 'Passwords don’t match.' : '' }));
          }}
          error={errs.pw2} />
        <button type="submit" className={ui.btnPrimary} disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
      </form>
    </section>
  );
}
