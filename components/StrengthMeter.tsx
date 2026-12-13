import { passwordScore, strengthLabels } from '@/lib/validation';
import { ui } from '@/lib/ui';

export default function StrengthMeter({ password, hintId }: { password: string; hintId: string }) {
  const s = passwordScore(password);
  const on = s === 1 ? 'bg-danger' : s === 2 ? 'bg-accent' : 'bg-ok';
  return (
    <>
      <div className="mt-2.5 grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className={`h-1 rounded-sm ${i < s ? on : 'bg-line'}`} />
        ))}
      </div>
      <div className={ui.hint} id={hintId} aria-live="polite">{strengthLabels[s]}</div>
    </>
  );
}
