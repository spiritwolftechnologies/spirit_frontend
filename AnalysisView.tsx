'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { api, type ApiError, type Json } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { flow } from '@/lib/ui';

interface HistoryItem {
  decision?: string;
  createdAt?: string;
}

// Render strings as-is; objects (e.g. { title, detail }) as readable text instead of "[object Object]".
function text(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (typeof v === 'object') {
    return Object.values(v as Record<string, unknown>).map(text).filter(Boolean).join(' – ');
  }
  return String(v);
}

function Section({ title, content }: { title: string; content: unknown }) {
  if (!content || (Array.isArray(content) && !content.length)) return null;
  return (
    <section>
      <h3>{title}</h3>
      {Array.isArray(content) ? (
        <ul>{content.map((v, i) => <li key={i}>{text(v)}</li>)}</ul>
      ) : (
        <p>{text(content)}</p>
      )}
    </section>
  );
}

function Report({ result }: { result: Json }) {
  const ref = useRef<HTMLDivElement>(null);
  const data: Json = result?.analysis ?? result?.data ?? result ?? {};
  const rawReport: Json = data.report ?? {};
  const report: Json = typeof rawReport === 'string' ? { executiveSummary: rawReport } : rawReport;
  const hasSections = ['executiveSummary', 'recommendation', 'keyConsiderations', 'nextSteps', 'risks', 'assumptions'].some((k) => {
    const v = report[k];
    return v && !(Array.isArray(v) && !v.length);
  });

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [result]);

  return (
    <div ref={ref} className={flow.report} aria-live="polite">
      <h2>Your analysis</h2>
      <Section title="Executive summary" content={report.executiveSummary} />
      <Section title="Recommendation" content={report.recommendation} />
      <Section title="Key considerations" content={report.keyConsiderations} />
      <Section title="Next steps" content={report.nextSteps} />
      <Section title="Risks" content={report.risks} />
      <Section title="Assumptions" content={report.assumptions} />
      {report.confidence && <p>Confidence: {text(report.confidence)}</p>}
      {!hasSections && !report.confidence && <pre className="whitespace-pre-wrap">{JSON.stringify(data, null, 2)}</pre>}
    </div>
  );
}

export default function AnalysisView() {
  const { logout, endSession } = useAuth();
  const [decision, setDecision] = useState('');
  const [details, setDetails] = useState('');
  const [context, setContext] = useState('');
  const [external, setExternal] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Json>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const loadHistory = useCallback(async () => {
    try {
      const data = await api.getAnalysisHistory();
      const list = data?.analyses ?? data?.data ?? data?.history ?? data;
      setHistory(Array.isArray(list) ? list : []);
    } catch (e) {
      if ((e as ApiError).status === 401) endSession();
    }
  }, [endSession]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const payload = { decision: decision.trim(), details: details.trim(), context: context.trim(), externalResearch: external };
    if (!payload.decision || !payload.details) {
      setError('Enter the decision and details first.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      setResult(await api.createAnalysis(payload));
      loadHistory();
    } catch (err) {
      if ((err as ApiError).status === 401) return endSession();
      setError((err as ApiError).message || 'Analysis could not be generated.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={flow.page}>
      <div className={flow.top}>
        <div className={flow.wordmark}>ATLAS</div>
        <button className={flow.btnSecondary} type="button" onClick={logout}>Log out</button>
      </div>
      <section className={flow.card}>
        <p className={flow.eyebrow}>Your workspace</p>
        <h1 className={flow.h1}>What decision are you working through?</h1>
        <p className={flow.lead}>Your saved business profile will automatically be included in this analysis.</p>
        <form onSubmit={onSubmit}>
          <div className={flow.field}>
            <label htmlFor="atlas-decision" className={flow.label}>Decision or question</label>
            <input className={flow.input} id="atlas-decision" required placeholder="e.g. Should we launch the new subscription plan?" value={decision} onChange={(e) => setDecision(e.target.value)} />
          </div>
          <div className={flow.field + ' mt-4'}>
            <label htmlFor="atlas-details" className={flow.label}>Details</label>
            <textarea className={flow.textarea} id="atlas-details" required placeholder="What options are you considering?" value={details} onChange={(e) => setDetails(e.target.value)} />
          </div>
          <div className={flow.field + ' mt-4'}>
            <label htmlFor="atlas-context" className={flow.label}>Additional context</label>
            <textarea className={flow.textarea} id="atlas-context" placeholder="Share relevant metrics, constraints or background..." value={context} onChange={(e) => setContext(e.target.value)} />
          </div>
          <label className="mt-4 flex items-center gap-[9px]">
            <input type="checkbox" checked={external} onChange={(e) => setExternal(e.target.checked)} /> Include external research
          </label>
          <div className={flow.error} role="alert">{error}</div>
          <div className={flow.actions}>
            <span />
            <button className={flow.btn} type="submit" disabled={busy}>{busy ? 'Generating…' : 'Generate analysis'}</button>
          </div>
        </form>
        {result && <Report result={result} />}
        {history.length > 0 && (
          <div className="mt-[30px]">
            <h2 className="mb-2 text-2xl font-bold">Recent analyses</h2>
            {history.map((item, i) => (
              <div key={i} className="border-t border-[#e1dbcf] py-3.5">
                <strong>{item.decision || 'Analysis'}</strong>
                {item.createdAt && !isNaN(new Date(item.createdAt).getTime()) && <div className="text-[#68716e]">{new Date(item.createdAt).toLocaleString()}</div>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
