import type { InputHTMLAttributes } from 'react';
import { ui } from '@/lib/ui';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  id: string;
  label: string;
  error?: string;
  onChange: (v: string) => void;
}

export default function TextField({ id, label, error, onChange, ...rest }: Props) {
  return (
    <div className={ui.field}>
      <label htmlFor={id} className={ui.label}>{label}</label>
      <input id={id} required className={ui.input} aria-invalid={error ? 'true' : 'false'} onChange={(e) => onChange(e.target.value)} {...rest} />
      <div className={ui.err} role="alert">{error}</div>
    </div>
  );
}
