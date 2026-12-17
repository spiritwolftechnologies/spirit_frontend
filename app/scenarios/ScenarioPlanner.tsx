'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { api, type ScenarioResult } from '@/lib/api';
import AppNavigation from '@/components/AppNavigation';

type Input = { monthlyRevenue: number; monthlyCosts: number; months: number; bestGrowthPct: number; baseGrowthPct: number; worstGrowthPct: number; costGrowthPct: number };
const fields: [keyof Input, string][] = [['monthlyRevenue', 'Current monthly revenue'], ['monthlyCosts', 'Current monthly costs'], ['months', 'Planning horizon in months'], ['bestGrowthPct', 'Best case monthly revenue growth (%)'], ['baseGrowthPct', 'Base case monthly revenue growth (%)'], ['worstGrowthPct', 'Worst case monthly revenue growth (%)'], ['costGrowthPct', 'Monthly cost growth (%)']];
const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export default function ScenarioPlanner() {
  const [input, setInput] = useState<Input>({ monthlyRevenue: 100000, monthlyCosts: 70000, months: 12, bestGrowthPct: 8, baseGrowthPct: 4, worstGrowthPct: -2, costGrowthPct: 2 });
  const [result, setResult] = useState<ScenarioResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void api.getOnboarding().then(({ onboarding }) => {
      const revenue = Number(String(onboarding?.monthlyRevenue || '').replace(/[^\d.-]/g, ''));
      const costs = Number(String(onboarding?.monthlyCosts || '').replace(/[^\d.-]/g, ''));
      setInput((current) => ({ ...current, ...(Number.isFinite(revenue) && revenue > 0 ? { monthlyRevenue: revenue } : {}), ...(Number.isFinite(costs) && costs > 0 ? { monthlyCosts: costs } : {}) }));
    }).catch(() => {});
  }, []);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try { setResult(await api.calculateScenarios(input)); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Scenario model failed.'); }
    finally { setBusy(false); }
  }
  return <><AppNavigation /><main className="min-h-screen bg-[#f5f6f2] px-4 py-6 text-[#24352e] sm:px-6 sm:py-8 lg:px-8"><div className="mx-auto max-w-5xl">
    <h1 className="text-2xl font-bold sm:text-3xl">Financial scenario model</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-[#68716e]">Compare best, base, and worst projections from your monthly run rate. Growth rates compound at the monthly percentages you enter.</p>
    {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <form onSubmit={submit} className="mt-6 grid gap-4 rounded-2xl border border-[#e3e8e1] bg-white p-5 sm:grid-cols-2">{fields.map(([key, label]) => <label key={key} className="text-sm font-semibold">{label}<input required type="number" step="any" value={input[key]} onChange={(event) => setInput((current) => ({ ...current, [key]: Number(event.target.value) }))} className="mt-1 block w-full rounded-lg border border-[#dce3dc] px-3 py-2" /></label>)}<button disabled={busy} className="rounded-xl bg-[#25483d] px-4 py-3 font-bold text-white sm:col-span-2">{busy ? 'Calculating…' : 'Calculate scenarios'}</button></form>
    {result && <><section className="mt-6 grid gap-4 md:grid-cols-3">{(['bestCase', 'baseCase', 'worstCase'] as const).map((key) => <article key={key} className="rounded-2xl border border-[#e3e8e1] bg-white p-5"><h2 className="font-bold capitalize">{key.replace('Case', ' case')}</h2><dl className="mt-4 space-y-2 text-sm"><div className="flex justify-between"><dt>Projected revenue</dt><dd className="font-semibold">{money.format(result.scenarios[key].monthlyRevenue)}</dd></div><div className="flex justify-between"><dt>Projected costs</dt><dd>{money.format(result.scenarios[key].monthlyCosts)}</dd></div><div className="flex justify-between border-t pt-2"><dt>Projected profit</dt><dd className="font-bold">{money.format(result.scenarios[key].monthlyProfit)}</dd></div></dl></article>)}</section><section className="mt-5 rounded-2xl border border-[#e3e8e1] bg-white p-5"><h2 className="font-bold">Calculation method</h2><p className="mt-2 text-sm leading-6">{result.methodology}</p><h3 className="mt-4 font-bold">Assumptions</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{result.assumptions.map((item) => <li key={item}>{item}</li>)}</ul></section></>}
  </div></main></>;
}
