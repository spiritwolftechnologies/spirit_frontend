import Link from 'next/link';
import { flow } from '@/lib/ui';

export default function Home() {
  return (
    <div className={flow.page}>
      <div className={flow.top}>
        <div className={flow.wordmark}>ATLAS</div>
        <div className={flow.cta}>
          <Link className={flow.btnSecondary} href="/login">Log in</Link>
          <Link className={flow.btn} href="/signup">Create account</Link>
        </div>
      </div>
      <div className={flow.card}>
        <p className={flow.eyebrow}>Decision intelligence for teams</p>
        <h1 className={flow.h1}>Make your next business decision with clarity.</h1>
        <p className={flow.lead}>
          Build your business profile, bring your most important question, and get a structured analysis with
          recommendations, risks and next steps.
        </p>
        <div className={flow.cta}>
          <Link className={flow.btn} href="/signup">Get started</Link>
          <Link className={flow.btnSecondary} href="/login">I already have an account</Link>
        </div>
      </div>
    </div>
  );
}
