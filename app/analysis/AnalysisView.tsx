'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { api, ApiError, type AnalysisRecord } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import AppNavigation from '@/components/AppNavigation';

function Icon({ name, className = '' }: { name: 'spark' | 'history' | 'search' | 'arrow' | 'plus' | 'refresh'; className?: string }) {
  const paths = {
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" /></>,
    history: <><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" /><path d="M3 3v5h5m4-1v5l3 2" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    plus: <><path d="M12 5v14m-7-7h14" /></>,
    refresh: <><path d="M20 7v5h-5" /><path d="M4 17v-5h5" /><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" /></>,
  };

  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function ReportList({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <section className="rounded-2xl border border-[#e6e9e4] bg-white p-5">
      <h3 className="mb-3 text-sm font-bold uppercase tracking-[.12em] text-[#62736a]">{title}</h3>
      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="flex gap-3 text-sm leading-6 text-[#46544c]">
            <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-[#668778]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Report({ analysis }: { analysis: AnalysisRecord }) {
  const reportRef = useRef<HTMLElement>(null);
  const confidence = analysis.report.confidence;
  function downloadJson() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(analysis, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = `atlas-analysis-${analysis.id}.json`; link.click(); URL.revokeObjectURL(url);
  }

  useEffect(() => {
    reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [analysis.id]);

  return (
    <section ref={reportRef} className="mt-7 scroll-mt-24" aria-live="polite">
      <div className="overflow-hidden rounded-[26px] bg-[#203a33] text-white shadow-[0_20px_55px_rgba(32,58,51,.16)]">
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-[#c2d7ca]">
              <span className="size-2 rounded-full bg-[#a6c8ae]" />
              Decision brief
            </span>
            <div className="flex items-center gap-3"><span className="text-xs text-white/65">{formatDate(analysis.createdAt)}</span><button type="button" onClick={() => window.print()} className="rounded-full border border-white/30 px-3 py-1.5 text-xs font-semibold print:hidden">Print / save PDF</button><button type="button" onClick={downloadJson} className="rounded-full border border-white/30 px-3 py-1.5 text-xs font-semibold print:hidden">Export JSON</button></div>
          </div>
          <h2 className="max-w-3xl text-2xl font-semibold leading-tight tracking-[-.02em] sm:text-[30px]">{analysis.decision}</h2>
          {analysis.report.executiveSummary && (
            <p className="mt-4 max-w-3xl text-[15px] leading-7 text-white/78">{analysis.report.executiveSummary}</p>
          )}
          {confidence && (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium capitalize text-white/90">
              <span className="size-1.5 rounded-full bg-[#b9d8bd]" />
              {confidence} confidence
            </div>
          )}
        </div>
        {analysis.report.recommendation && (
          <div className="border-t border-white/10 bg-white/[.06] px-6 py-6 sm:px-8">
            <p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-[#c2d7ca]">Recommendation</p>
            <p className="text-[17px] font-medium leading-7 text-white">{analysis.report.recommendation}</p>
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <ReportList title="Key considerations" items={analysis.report.keyConsiderations} />
        <ReportList title="Next steps" items={analysis.report.nextSteps} />
        <ReportList title="Risks" items={analysis.report.risks} />
        <ReportList title="Assumptions" items={analysis.report.assumptions} />
        <ReportList title="Evidence backed facts" items={analysis.report.facts} />
        <ReportList title="Calculations and methods" items={analysis.report.calculations} />
        <ReportList title="Hypotheses to validate" items={analysis.report.hypotheses} />
      </div>
      {analysis.report.scenarios && <section className="mt-4 grid gap-3 md:grid-cols-3">{(['bestCase', 'baseCase', 'worstCase'] as const).map((key) => analysis.report.scenarios?.[key] ? <article key={key} className="rounded-2xl border border-[#e6e9e4] bg-white p-5"><h3 className="text-sm font-bold uppercase tracking-[.12em] text-[#62736a]">{key.replace('Case', ' case')}</h3><p className="mt-2 text-sm leading-6 text-[#46544c]">{analysis.report.scenarios?.[key]}</p></article> : null)}</section>}
      {!!analysis.report.internalEvidence?.length && <section className="mt-4 rounded-2xl border border-[#e6e9e4] bg-white p-5"><h3 className="mb-3 text-sm font-bold uppercase tracking-[.12em] text-[#62736a]">Workspace document evidence</h3><ul className="space-y-3">{analysis.report.internalEvidence.map((item) => <li key={item.documentId} className="text-sm"><strong>{item.fileName}</strong><p className="mt-1 text-[#46544c]">{item.excerpt}</p></li>)}</ul></section>}
      {!!analysis.report.sources?.length && (
        <section className="mt-4 rounded-2xl border border-[#e6e9e4] bg-white p-5">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-[.12em] text-[#62736a]">External sources</h3>
          <ul className="space-y-3">
            {analysis.report.sources.map((source, index) => (
              <li key={`${source.url}-${index}`} className="text-sm leading-6">
                <a className="font-semibold text-[#315e4b] underline" href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
                {source.publishedDate && <span className="ml-2 text-[#748078]">{source.publishedDate}</span>}
                {source.content && <p className="mt-1 text-[#46544c]">{source.content}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}

export default function AnalysisView() {
  const { endSession } = useAuth();
  const [decision, setDecision] = useState('');
  const [details, setDetails] = useState('');
  const [context, setContext] = useState('');
  const [externalResearch, setExternalResearch] = useState(false);
  const [error, setError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [busy, setBusy] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [search, setSearch] = useState('');
  const [activeAnalysis, setActiveAnalysis] = useState<AnalysisRecord | null>(null);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError('');
    try {
      const response = await api.getAnalysisHistory();
      setHistory(response.analyses);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        endSession();
        return;
      }
      setHistoryError(caught instanceof Error ? caught.message : 'Your analysis history could not be loaded.');
    } finally {
      setHistoryLoading(false);
    }
  }, [endSession]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const payload = {
      decision: decision.trim(),
      details: details.trim(),
      context: context.trim(),
      externalResearch,
    };
    if (payload.decision.length < 8) {
      setError('Describe your decision in at least 8 characters.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      const response = await api.createAnalysis(payload);
      setActiveAnalysis(response.analysis);
      setHistory((items) => [response.analysis, ...items.filter((item) => item.id !== response.analysis.id)].slice(0, 50));
      void loadHistory();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        endSession();
        return;
      }
      setError(caught instanceof Error ? caught.message : 'Your analysis could not be generated. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const visibleHistory = history.filter((item) => item.decision.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));

  function startNewAnalysis() {
    setActiveAnalysis(null);
    setError('');
    setDecision('');
    setDetails('');
    setContext('');
    setExternalResearch(false);
  }

  return (
    <div className="min-h-screen bg-[#f5f6f2] text-[#24352e]">
      <AppNavigation />

      <main className="mx-auto max-w-[1320px] px-5 pb-16 pt-9 sm:px-8 sm:pt-12">
        <div className="mb-8 max-w-3xl">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#dce7dc] bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.15em] text-[#4c7160]">
            <Icon name="spark" className="size-4" /> Clear thinking, better decisions
          </p>
          <h1 className="text-[clamp(34px,5vw,54px)] font-semibold leading-[1.05] tracking-[-.045em] text-[#243b31]">
            Turn a tough decision<br className="hidden sm:block" /> into your next move.
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-[#6b786f]">
            Bring the question you’re working through. ATLAS combines your business profile with the context you share to create a clear, actionable brief.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(330px,.75fr)]">
          <section className="rounded-[26px] border border-[#e3e8e1] bg-white p-5 shadow-[0_18px_55px_rgba(35,59,48,.045)] sm:p-8">
            <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.15em] text-[#769080]">Start with the question</p>
                <h2 className="mt-2 text-[23px] font-semibold tracking-[-.025em] text-[#263b31]">What are you deciding?</h2>
                <p className="mt-1 text-sm leading-6 text-[#77827a]">Your saved business profile is included automatically.</p>
              </div>
              {activeAnalysis && (
                <button type="button" onClick={startNewAnalysis} className="inline-flex items-center gap-2 rounded-full border border-[#dfe7df] px-3.5 py-2 text-sm font-semibold text-[#4b6a58] transition hover:bg-[#f4f8f3]">
                  <Icon name="plus" className="size-4" /> New analysis
                </button>
              )}
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
              <div>
                <label htmlFor="atlas-decision" className="mb-2 block text-sm font-semibold text-[#33463a]">Decision or question <span className="text-[#9b5b43]">*</span></label>
                <input
                  className="w-full rounded-[13px] border border-[#dce3dc] bg-[#fcfdfb] px-4 py-3.5 text-[15px] text-[#273b31] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#73917e] focus:ring-4 focus:ring-[#73917e]/10"
                  id="atlas-decision"
                  required
                  placeholder="e.g. Should we launch the new subscription plan?"
                  value={decision}
                  onChange={(event) => setDecision(event.target.value)}
                />
              </div>

              <div>
                  <label htmlFor="atlas-details" className="mb-2 block text-sm font-semibold text-[#33463a]">What are your options? <span className="text-[#748078]">· optional</span></label>
                <textarea
                  className="min-h-[112px] w-full resize-y rounded-[13px] border border-[#dce3dc] bg-[#fcfdfb] px-4 py-3.5 text-[15px] leading-6 text-[#273b31] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#73917e] focus:ring-4 focus:ring-[#73917e]/10"
                  id="atlas-details"
                  placeholder="Describe the options you’re considering and what a good outcome looks like..."
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                />
              </div>

              <div>
                <label htmlFor="atlas-context" className="mb-2 block text-sm font-semibold text-[#33463a]">Useful context <span className="font-normal text-[#89948c]">· optional</span></label>
                <textarea
                  className="min-h-[90px] w-full resize-y rounded-[13px] border border-[#dce3dc] bg-[#fcfdfb] px-4 py-3.5 text-[15px] leading-6 text-[#273b31] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#73917e] focus:ring-4 focus:ring-[#73917e]/10"
                  id="atlas-context"
                  placeholder="Metrics, constraints, timing, or anything else that could affect the decision..."
                  value={context}
                  onChange={(event) => setContext(event.target.value)}
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#e8ece6] bg-[#f8faf7] p-4">
                <input
                  className="peer sr-only"
                  type="checkbox"
                  checked={externalResearch}
                  onChange={(event) => setExternalResearch(event.target.checked)}
                />
                <span aria-hidden="true" className="relative mt-0.5 h-[22px] w-10 shrink-0 rounded-full bg-[#d5ddd6] transition peer-checked:bg-[#547c68] after:absolute after:left-[3px] after:top-[3px] after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:after:translate-x-[18px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#547c68]" />
                <span>
                  <span className="block text-sm font-semibold text-[#3d5144]">Include external research</span>
                  <span className="mt-1 block text-xs leading-5 text-[#7b887e]">Opt in to add relevant outside information to your brief.</span>
                </span>
              </label>

              {error && <p role="alert" className="rounded-xl border border-[#f0d7d0] bg-[#fff7f4] px-4 py-3 text-sm leading-6 text-[#9b4635]">{error}</p>}

              <button
                type="submit"
                disabled={busy}
                className="group inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-[#25483d] px-5 py-3 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(37,72,61,.16)] transition hover:bg-[#1d3b32] disabled:cursor-wait disabled:opacity-65"
              >
                {busy ? (
                  <><span className="size-4 animate-spin rounded-full border-2 border-white/35 border-t-white" /> Building your decision brief…</>
                ) : (
                  <>Generate my analysis <Icon name="arrow" className="size-[18px] transition group-hover:translate-x-1" /></>
                )}
              </button>
              <p className="text-center text-xs text-[#8b968d]">Your analysis is private to your account.</p>
            </form>

            {activeAnalysis && <Report analysis={activeAnalysis} />}
          </section>

          <aside className="rounded-[26px] border border-[#e3e8e1] bg-white p-5 shadow-[0_18px_55px_rgba(35,59,48,.045)] sm:p-6 lg:sticky lg:top-[92px]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-[#789080]"><Icon name="history" className="size-4" /> Your workspace</p>
                <h2 className="mt-2 text-xl font-semibold tracking-[-.02em] text-[#293d32]">Analysis history</h2>
              </div>
              <span className="rounded-full bg-[#eef4ed] px-2.5 py-1 text-xs font-semibold text-[#52715d]">{history.length}</span>
            </div>
            <p className="mt-1 text-sm text-[#7b877e]">Pick up where you left off.</p>

            <label className="mt-5 flex items-center gap-2.5 rounded-xl border border-[#e3e8e2] bg-[#fafbf9] px-3.5">
              <Icon name="search" className="size-[17px] shrink-0 text-[#8b988e]" />
              <input
                type="search"
                aria-label="Search analysis history"
                placeholder="Search your decisions"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-11 min-w-0 flex-1 bg-transparent text-sm text-[#34483b] outline-none placeholder:text-[#9aa49c]"
              />
            </label>

            {historyError && (
              <div role="alert" className="mt-4 rounded-xl border border-[#f0d7d0] bg-[#fff7f4] p-4">
                <p className="text-sm leading-6 text-[#9b4635]">{historyError}</p>
                <button type="button" onClick={() => void loadHistory()} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#72503e]">
                  <Icon name="refresh" className="size-4" /> Try again
                </button>
              </div>
            )}

            {historyLoading && history.length === 0 && (
              <div className="mt-5 space-y-3" aria-label="Loading analysis history">
                {[0, 1, 2].map((item) => <div key={item} className="h-[88px] animate-pulse rounded-2xl bg-[#f1f4ef]" />)}
              </div>
            )}

            {!historyLoading && !historyError && history.length === 0 && (
              <div className="mt-5 rounded-2xl border border-dashed border-[#dce5dc] bg-[#fafbf9] px-5 py-8 text-center">
                <span className="mx-auto grid size-11 place-items-center rounded-full bg-[#edf3ec] text-[#62816d]"><Icon name="history" className="size-5" /></span>
                <h3 className="mt-4 text-sm font-semibold text-[#42564a]">Your story starts here</h3>
                <p className="mt-1 text-xs leading-5 text-[#849087]">Generate your first brief and it’ll be saved here.</p>
              </div>
            )}

            {!historyError && history.length > 0 && visibleHistory.length === 0 && (
              <p className="px-2 py-8 text-center text-sm text-[#7d8980]">No decisions match “{search}”.</p>
            )}

            {!historyError && visibleHistory.length > 0 && (
              <div className="mt-4 max-h-[560px] space-y-2 overflow-y-auto pr-1">
                {historyLoading && <p className="px-1 pb-1 text-[11px] font-medium text-[#8a968c]">Updating history…</p>}
                {visibleHistory.map((item) => {
                  const selected = activeAnalysis?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveAnalysis(item)}
                      aria-pressed={selected}
                      className={`w-full rounded-2xl border p-4 text-left transition ${selected ? 'border-[#9ab5a0] bg-[#f1f6f0] shadow-[inset_3px_0_0_#547c68]' : 'border-transparent bg-[#f8faf7] hover:border-[#e1e9e0] hover:bg-[#f4f7f3]'}`}
                    >
                      <span className="line-clamp-2 block text-sm font-semibold leading-5 text-[#34483b]">{item.decision}</span>
                      {item.report.executiveSummary && <span className="mt-1.5 line-clamp-2 block text-xs leading-5 text-[#768278]">{item.report.executiveSummary}</span>}
                      <span className="mt-3 flex items-center justify-between gap-2 text-[11px] text-[#8b968d]">
                        <span>{formatDate(item.createdAt)}</span>
                        <Icon name="arrow" className="size-4 shrink-0 text-[#718a78]" />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {!historyError && history.length > 0 && (
              <button type="button" onClick={() => void loadHistory()} disabled={historyLoading} className="mt-4 inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-[#698072] transition hover:bg-[#f4f7f3] disabled:opacity-50">
                <Icon name="refresh" className="size-3.5" /> Refresh history
              </button>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
