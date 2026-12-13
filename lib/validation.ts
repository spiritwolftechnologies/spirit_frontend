export const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(v: string): string {
  const t = v.trim();
  return !t ? 'Enter your email address.' : !emailRe.test(t) ? 'Enter a valid email, like you@example.com.' : '';
}

export function passwordScore(p: string): number {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p) && p.length >= 8) s++;
  return p ? Math.max(1, s) : 0;
}

export const strengthLabels = [
  'Use 8 or more characters with a mix of letters, numbers and symbols.',
  'Weak: add more characters and variety.',
  'Fair: add a number or symbol.',
  'Good: almost there.',
  'Strong password.',
];

export function validateNewPassword(pw: string): string {
  return pw.length < 8
    ? 'Use at least 8 characters.'
    : passwordScore(pw) < 3
      ? 'Add a number or a mix of upper and lower case letters.'
      : '';
}

export const confirmError = (pw: string, pw2: string): string =>
  !pw || pw2 !== pw ? 'Passwords don’t match.' : '';

export function focusId(id: string) {
  document.getElementById(id)?.focus();
}
