'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, startSocial, type ApiError } from '@/lib/api';
import { confirmError, focusId, validateEmail, validateNewPassword } from '@/lib/validation';
import SocialButtons from '@/components/SocialButtons';
import TextField from '@/components/TextField';
import PasswordField from '@/components/PasswordField';
import StrengthMeter from '@/components/StrengthMeter';
import ApiFormError from '@/components/ApiFormError';
import { ui } from '@/lib/ui';

type Errs = Partial<Record<'name' | 'email' | 'pw' | 'pw2' | 'terms', string>>;

export default function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [terms, setTerms] = useState(false);
  const [errs, setErrs] = useState<Errs>({});
  const [formErr, setFormErr] = useState<ApiError | null>(null);
  const [socialErr, setSocialErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Errs = {
      name: name.trim() ? '' : 'Enter your full name.',
      email: validateEmail(email),
      pw: validateNewPassword(pw),
      pw2: confirmError(pw, pw2),
      terms: terms ? '' : 'Accept the terms to create your account.',
    };
    setErrs(next);
    const order: [keyof Errs, string][] = [['name', 's-name'], ['email', 's-email'], ['pw', 's-pw'], ['pw2', 's-pw2'], ['terms', 's-terms']];
    for (const [k, id] of order) if (next[k]) return focusId(id);

    setFormErr(null);
    setBusy(true);
    const em = email.trim();
    try {
      await api.signup({ name: name.trim(), email: em, password: pw });
      sessionStorage.setItem('atlas.pending-email', em);
      router.push('/verify');
    } catch (err) {
      setFormErr(err as ApiError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={ui.view} aria-labelledby="h-signup">
      <h2 id="h-signup" className={ui.h2}>Create your account</h2>
      <p className={ui.sub}>Free to start. No credit card needed.</p>
      <SocialButtons onSelect={(p) => setSocialErr(startSocial(p))} />
      <div className="mt-3 text-[13px] text-danger" role="alert">{socialErr}</div>
      <div className="my-6 flex items-center gap-3.5 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or sign up with email</div>
      <form onSubmit={onSubmit} noValidate>
        <TextField id="s-name" label="Full name" type="text" autoComplete="name" placeholder="Your name"
          value={name} onChange={setName} error={errs.name} />
        <TextField id="s-email" label="Email" type="email" autoComplete="email" placeholder="you@example.com"
          value={email} onChange={setEmail} error={errs.email}
          onBlur={() => email && setErrs((s) => ({ ...s, email: validateEmail(email) }))} />
        <PasswordField id="s-pw" label="Password" autoComplete="new-password" placeholder="At least 8 characters"
          value={pw} onChange={setPw} error={errs.pw} describedBy="s-hint">
          <StrengthMeter password={pw} hintId="s-hint" />
        </PasswordField>
        <PasswordField id="s-pw2" label="Confirm password" autoComplete="new-password" placeholder="Re-enter your password"
          value={pw2}
          onChange={(v) => {
            setPw2(v);
            if (v) setErrs((s) => ({ ...s, pw2: v !== pw ? 'Passwords don’t match.' : '' }));
          }}
          error={errs.pw2} />
        <div className="mb-3.5">
          <label className={ui.check}>
            <input className={ui.checkInput} type="checkbox" id="s-terms" checked={terms} onChange={(e) => setTerms(e.target.checked)} />{' '}
            <span>I agree to the <Link className={ui.link + ' text-ink'} href="/signup">Terms of Service</Link> and <Link className={ui.link + ' text-ink'} href="/signup">Privacy Policy</Link>.</span>
          </label>
          <div className={ui.err} role="alert">{errs.terms}</div>
        </div>
        <ApiFormError error={formErr} />
        <button type="submit" className={ui.btnPrimary} disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">Already have an account? <Link className={ui.link + ' text-ink'} href="/login">Log in</Link></p>
    </section>
  );
}
