'use client';

import { useState, type ReactNode } from 'react';
import { ui } from '@/lib/ui';

interface Props {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  autoComplete: string;
  placeholder: string;
  describedBy?: string;
  children?: ReactNode; // e.g. <StrengthMeter/>, rendered between the input and the error
}

export default function PasswordField({ id, label, value, onChange, error, autoComplete, placeholder, describedBy, children }: Props) {
  const [show, setShow] = useState(false);
  return (
    <div className={ui.field}>
      <label htmlFor={id} className={ui.label}>{label}</label>
      <div className="relative">
        <input
          id={id}
          className={ui.input + ' pr-[72px]'}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required
          aria-describedby={describedBy}
          aria-invalid={error ? 'true' : 'false'}
        />
        <button
          type="button"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg px-2.5 py-2 text-sm font-semibold text-muted"
          aria-label={show ? 'Hide password' : 'Show password'}
          onClick={() => setShow((s) => !s)}
        >
          {show ? 'Hide' : 'Show'}
        </button>
      </div>
      {children}
      <div className={ui.err} role="alert">{error}</div>
    </div>
  );
}
