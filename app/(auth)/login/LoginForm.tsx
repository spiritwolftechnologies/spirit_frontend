'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, startSocial, type ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { focusId, validateEmail } from '@/lib/validation';
import SocialButtons from '@/components/SocialButtons';
import TextField from '@/components/TextField';
import PasswordField from '@/components/PasswordField';
import ApiFormError from '@/components/ApiFormError';
import { ui } from '@/lib/ui';

export default function LoginForm() {
  const router = useRouter();
  const { authDone, notice, setNotice } = useAuth();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [errs, setErrs] = useState<{ email?: string; pw?: string }>({});
  const [formErr, setFormErr] = useState<ApiError | null>(null);
  const [verified, setVerified] = useState(false);
  const [socialErr, setSocialErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setVerified(new URLSearchParams(window.location.search).get('verified') !== null);
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormErr(null);
    setVerified(false);
    const emailMsg = validateEmail(email);
    const pwMsg = pw ? '' : 'Enter your password.';
    setErrs({ email: emailMsg, pw: pwMsg });
    if (emailMsg) return focusId('l-email');
    if (pwMsg) return focusId('l-pw');

    setBusy(true);
    try {
      const res = await api.login(email.trim(), pw);
      await authDone(res, email.trim());
    } catch (err) {
      setFormErr(err as ApiError);
    } finally {
      setBusy(false);
    }
  }

  function forgot() {
    const q = email.trim() ? `?email=${encodeURIComponent(email.trim())}` : '';
    router.push('/forgot' + q);
  }

  return (
    <section className={ui.view} aria-labelledby="h-login">
      <h2 id="h-login" className={ui.h2}>Welcome back</h2>
      <p className={ui.sub}>Log in to your ATLAS account.</p>
      <SocialButtons
        onSelect={(p) => {
          setNotice('');
          setSocialErr(startSocial(p));
        }}
      />
      <div className="mt-3 text-[13px] text-danger" role="alert">{socialErr || notice}</div>
      <div className="my-6 flex items-center gap-3.5 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or log in with email</div>
      <form onSubmit={onSubmit} noValidate>
        <TextField id="l-email" label="Email" type="email" autoComplete="email" placeholder="you@example.com"
          value={email} onChange={setEmail} error={errs.email}
          onBlur={() => email && setErrs((s) => ({ ...s, email: validateEmail(email) }))} />
        <PasswordField id="l-pw" label="Password" autoComplete="current-password" placeholder="Enter your password"
          value={pw} onChange={setPw} error={errs.pw} />
        <div className="mb-[18px] mt-1 flex items-center justify-between gap-3 text-sm">
          <label className={ui.check}><input className={ui.checkInput} type="checkbox" id="l-remember" /> Keep me logged in</label>
          <button type="button" className={ui.link} onClick={forgot}>Forgot password?</button>
        </div>
        {verified ? (
          <div className="mb-2 text-[13px] text-ok" role="alert">Email verified. You can log in now.</div>
        ) : (
          <ApiFormError error={formErr} />
        )}
        <button type="submit" className={ui.btnPrimary} disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">New to ATLAS? <Link className={ui.link + ' text-ink'} href="/signup">Create an account</Link></p>
    </section>
  );
}
