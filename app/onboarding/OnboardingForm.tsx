'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api, type ApiError, type OnboardingPayload } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { focusId } from '@/lib/validation';
import { flow } from '@/lib/ui';
import { store } from '@/lib/storage';

type Form = Omit<OnboardingPayload, 'competitors'> & { competitors: string };
type ListKey = 'customerTypes' | 'geographicMarkets' | 'competitiveMoats' | 'quarterlyGoals';
type TextKey = Exclude<keyof Form, ListKey>;

const empty: Form = {
  businessName: '', industry: '', businessModel: '', products: '', stage: '', description: '', targetCustomerProfile: '',
  customerTypes: [], geographicMarkets: [], averageDealSize: '', salesMotion: '', competitors: '',
  pricingModel: '', competitiveMoats: [], pricingFriction: '', quarterlyGoals: [], biggestObstacle: '',
  businessInquiry: '', planningHorizon: '3 Months',
  monthlyRevenue: '', monthlyCosts: '',
};

const required: [TextKey, string][][] = [
  [['businessName', 'Enter your business name.'], ['industry', 'Enter your industry.'], ['businessModel', 'Choose your business model.'], ['products', 'Describe your products or services.'], ['stage', 'Choose your business stage.']],
  [['targetCustomerProfile', 'Describe your target customer profile.']],
  [],
  [['businessInquiry', 'Enter the business question you want help with.']],
];

const opts = (...v: string[]) => v.map((x) => [x, x] as [string, string]);
const CUSTOMER_TYPES = opts('B2B Mid-Market', 'B2B Enterprise', 'B2C', 'SMB', 'Government');
const MARKETS = opts('North America', 'Europe', 'Asia-Pacific', 'India', 'Global');
const MOATS = opts('Proprietary IP', 'Switching Cost', 'Network Effects', 'Brand', 'Data Advantage');
const GOALS: [string, string][] = [
  ['Increase Conversion / Win Rate', 'Increase conversion'], ['Reduce Churn', 'Reduce churn'], ['Grow Revenue', 'Grow revenue'],
  ['Expand Market', 'Expand market'], ['Improve Product', 'Improve product'],
];

function Field({ id, label, full, children }: { id?: string; label: string; full?: boolean; children: ReactNode }) {
  return (
    <div className={full ? flow.fieldFull : flow.field}>
      <label htmlFor={id} className={flow.label}>{label}</label>
      {children}
    </div>
  );
}

function Select({ id, value, onChange, options, placeholder }: { id: string; value: string; onChange: (v: string) => void; options: string[]; placeholder?: string }) {
  return (
    <select id={id} className={flow.input} value={value} onChange={(e) => onChange(e.target.value)}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

export default function OnboardingForm() {
  const router = useRouter();
  const { notice, setNotice } = useAuth();
  const [step, setStep] = useState(0);
  const [f, setF] = useState<Form>(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let active = true;
    void api.getWorkspaces().then(async ({ workspaces }) => {
      let selectedId = store.get<string>('sw.workspaceId');
      if (!selectedId || !workspaces.some((workspace) => workspace.id === selectedId && workspace.status === 'active')) {
        if (!workspaces.length) {
          const created = await api.createWorkspace('My Business');
          selectedId = created.workspace.id;
        } else {
          const active = workspaces.find((workspace) => workspace.status === 'active');
          selectedId = active?.id || workspaces[0].id;
          if (!active) await api.restoreWorkspace(selectedId);
        }
        store.set('sw.workspaceId', selectedId);
      }
      if (active) void api.getOnboarding().then((result) => {
        if (result.completed) setEditing(true);
        if (result.onboarding) setF((current) => ({ ...current, ...result.onboarding, competitors: (result.onboarding.competitors || []).join(', ') }));
      }).catch(() => {});
    }).catch(() => {});
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    if (notice) {
      setError(notice);
      setNotice('');
    }
  }, [notice, setNotice]);

  const text = (k: TextKey) => ({ value: f[k] as string, onChange: (v: string) => setF((s) => ({ ...s, [k]: v })) });
  const toggle = (k: ListKey, v: string) =>
    setF((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));

  function checks(k: ListKey, label: string, options: [string, string][]) {
    return (
      <Field label={label} full>
        <div className={flow.checks}>
          {options.map(([value, text]) => (
            <label key={value} className={flow.checkLabel}>
              <input type="checkbox" name={k} value={value} checked={f[k].includes(value)} onChange={() => toggle(k, value)} /> {text}
            </label>
          ))}
        </div>
      </Field>
    );
  }

  function validateStep(): boolean {
    for (const [key, msg] of required[step]) {
      if (!f[key].trim()) {
        setError(msg);
        focusId('ob-' + key);
        return false;
      }
    }
    const selections: Partial<Record<ListKey, string>> = step === 1
      ? { customerTypes: 'Choose at least one customer type.', geographicMarkets: 'Choose at least one geographic market.' }
      : step === 3 ? { quarterlyGoals: 'Choose at least one quarterly goal.' } : {};
    for (const [key, message] of Object.entries(selections) as [ListKey, string][]) {
      if (!f[key].length) {
        setError(message);
        return false;
      }
    }
    return true;
  }

  function goTo(n: number) {
    setStep(Math.max(0, Math.min(3, n)));
    setError('');
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validateStep() || busy) return;
    if (step < 3) return goTo(step + 1); // Enter key on earlier steps = Continue
    const t = (s: string) => s.trim();
    const payload: OnboardingPayload = {
      ...f,
      businessName: t(f.businessName), industry: t(f.industry), description: t(f.description),
      targetCustomerProfile: t(f.targetCustomerProfile), averageDealSize: t(f.averageDealSize),
      competitors: f.competitors.split(',').map(t).filter(Boolean),
      pricingFriction: t(f.pricingFriction), businessInquiry: t(f.businessInquiry),
    };
    setBusy(true);
    try {
      const result = editing ? await api.updateOnboarding(payload) : await api.saveOnboarding(payload);
      if (result && result.completed === false) {
        setError('The server did not confirm onboarding completion. Please review your answers.');
        return;
      }
      router.push('/analysis');
    } catch (err) {
      setError((err as ApiError).message || 'Could not save your business profile.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={flow.backdrop}>
      <section className={flow.modal} role="dialog" aria-modal="true" aria-labelledby="atlas-ob-title">
        <div className={flow.wordmark + ' mb-5'}>ATLAS</div>
        <h1 id="atlas-ob-title" className="mb-2 text-[32px] font-bold leading-tight text-[#292e30]">Let’s understand your business</h1>
        <p className="text-[#68716e]">Complete these four short steps. Your answers are saved together when you finish.</p>
        <div className={flow.steps} aria-label="Onboarding progress">
          {[0, 1, 2, 3].map((i) => <span key={i} className={i <= step ? flow.dotActive : flow.dot} />)}
        </div>
        <form onSubmit={onSubmit} noValidate>
          {step === 0 && (
            <div>
              <h2 className="mb-3.5 text-2xl font-bold text-[#292e30]">01 · Business overview</h2>
              <div className={flow.grid}>
                <Field id="ob-businessName" label="Business name"><input className={flow.input} id="ob-businessName" required value={f.businessName} onChange={(e) => text('businessName').onChange(e.target.value)} /></Field>
                <Field id="ob-industry" label="Industry"><input className={flow.input} id="ob-industry" required placeholder="e.g. SaaS, healthcare, retail" value={f.industry} onChange={(e) => text('industry').onChange(e.target.value)} /></Field>
                <Field id="ob-businessModel" label="Business model"><Select id="ob-businessModel" placeholder="Select model" options={['B2B', 'B2C', 'B2B2C', 'Marketplace', 'Subscription / SaaS', 'Services', 'Other']} {...text('businessModel')} /></Field>
                <Field id="ob-stage" label="Business stage"><Select id="ob-stage" placeholder="Select stage" options={['Idea', 'Early-stage', 'Growing', 'Established', 'Scaling']} {...text('stage')} /></Field>
                <Field id="ob-products" label="Products or services offered" full><textarea className={flow.textarea} id="ob-products" required value={f.products} onChange={(e) => text('products').onChange(e.target.value)} /></Field>
                <Field id="ob-description" label="What does your business do?" full><textarea className={flow.textarea} id="ob-description" required value={f.description} onChange={(e) => text('description').onChange(e.target.value)} /></Field>
              </div>
            </div>
          )}
          {step === 1 && (
            <div>
              <h2 className="mb-3.5 text-2xl font-bold text-[#292e30]">02 · Customers and market</h2>
              <div className={flow.grid}>
                <Field id="ob-targetCustomerProfile" label="Ideal target customer profile" full><textarea className={flow.textarea} id="ob-targetCustomerProfile" required value={f.targetCustomerProfile} onChange={(e) => text('targetCustomerProfile').onChange(e.target.value)} /></Field>
                {checks('customerTypes', 'Customer types', CUSTOMER_TYPES)}
                {checks('geographicMarkets', 'Geographic markets', MARKETS)}
                <Field id="ob-averageDealSize" label="Average deal size"><input className={flow.input} id="ob-averageDealSize" placeholder="e.g. $45,000" value={f.averageDealSize} onChange={(e) => text('averageDealSize').onChange(e.target.value)} /></Field>
                <Field id="ob-salesMotion" label="Sales motion"><Select id="ob-salesMotion" placeholder="Select" options={['Self-serve', 'Sales-Assisted', 'Enterprise Sales', 'Channel / Partner', 'Hybrid']} {...text('salesMotion')} /></Field>
              </div>
            </div>
          )}
          {step === 2 && (
            <div>
              <h2 className="mb-3.5 text-2xl font-bold text-[#292e30]">03 · Positioning and pricing</h2>
              <div className={flow.grid}>
                <Field id="ob-competitors" label="Main competitors (comma-separated)" full><input className={flow.input} id="ob-competitors" placeholder="e.g. Competitor A, Competitor B" value={f.competitors} onChange={(e) => text('competitors').onChange(e.target.value)} /></Field>
                <Field id="ob-pricingModel" label="Pricing model"><Select id="ob-pricingModel" placeholder="Select" options={['Subscription / SaaS', 'Usage-based', 'One-time', 'Freemium', 'Services', 'Hybrid']} {...text('pricingModel')} /></Field>
                {checks('competitiveMoats', 'Competitive moats', MOATS)}
                <Field id="ob-pricingFriction" label="What friction do customers face around pricing?" full><textarea className={flow.textarea} id="ob-pricingFriction" value={f.pricingFriction} onChange={(e) => text('pricingFriction').onChange(e.target.value)} /></Field>
              </div>
            </div>
          )}
          {step === 3 && (
            <div>
              <h2 className="mb-3.5 text-2xl font-bold text-[#292e30]">04 · Goals and priorities</h2>
              <div className={flow.grid}>
                {checks('quarterlyGoals', 'Quarterly goals', GOALS)}
                <Field id="ob-biggestObstacle" label="Biggest current obstacle" full><Select id="ob-biggestObstacle" placeholder="Select" options={['Unclear ICP Definition', 'Customer Acquisition', 'Retention / Churn', 'Pricing', 'Competition', 'Product-Market Fit', 'Operational Scale']} {...text('biggestObstacle')} /></Field>
                <Field id="ob-businessInquiry" label="What business question do you want help answering?" full><textarea className={flow.textarea} id="ob-businessInquiry" required placeholder="Describe the decision or challenge..." value={f.businessInquiry} onChange={(e) => text('businessInquiry').onChange(e.target.value)} /></Field>
                <Field id="ob-planningHorizon" label="Planning horizon"><Select id="ob-planningHorizon" options={['3 Months', '6 Months', '12 Months', '12+ Months']} {...text('planningHorizon')} /></Field>
                <Field id="ob-monthlyRevenue" label="Current monthly revenue · optional"><input className={flow.input} id="ob-monthlyRevenue" inputMode="decimal" placeholder="e.g. 100000" value={f.monthlyRevenue} onChange={(e) => text('monthlyRevenue').onChange(e.target.value)} /></Field>
                <Field id="ob-monthlyCosts" label="Current monthly costs · optional"><input className={flow.input} id="ob-monthlyCosts" inputMode="decimal" placeholder="e.g. 70000" value={f.monthlyCosts} onChange={(e) => text('monthlyCosts').onChange(e.target.value)} /></Field>
              </div>
            </div>
          )}
          <div className={flow.error} role="alert">{error}</div>
          <div className={flow.actions}>
            {step > 0 && <button type="button" className={flow.btnSecondary} onClick={() => goTo(step - 1)}>Back</button>}
            <span className="flex-1" />
            {step < 3 ? (
              <button type="button" className={flow.btn} onClick={() => validateStep() && goTo(step + 1)}>Continue</button>
            ) : (
              <button type="submit" className={flow.btn} disabled={busy}>{busy ? 'Saving profile…' : 'Save profile & continue'}</button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
