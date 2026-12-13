import { authErrorMessage, type ApiError } from '@/lib/api';
import { ui } from '@/lib/ui';

export default function ApiFormError({ error }: { error: ApiError | null }) {
  const m = error ? authErrorMessage(error) : null;
  return (
    <div className={ui.errForm} role="alert">
      {m?.text}
      {m?.note && <div className="mt-1.5 block text-[13px]">{m.note}</div>}
    </div>
  );
}
