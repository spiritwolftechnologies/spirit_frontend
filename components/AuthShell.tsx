'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import Logo from './Logo';
import Mark from './Mark';
import { ui } from '@/lib/ui';

const tab =
  'rounded-[9px] px-3 py-2.5 text-center text-[15px] font-semibold text-muted no-underline aria-[current=page]:bg-primary aria-[current=page]:text-primary-fg';

export default function AuthShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const showTabs = path === '/login' || path === '/signup';
  return (
    <div className="grid min-h-screen grid-cols-1 min-[861px]:grid-cols-[minmax(320px,5fr)_7fr]">
      <aside className="relative flex flex-col justify-between overflow-hidden bg-brand px-6 py-5 text-brand-fg min-[861px]:px-14 min-[861px]:py-12">
        <Logo className="w-[130px] min-[861px]:w-[min(100%,360px)]" />
        <div className="relative z-[1] hidden min-[861px]:block">
          <h1 className="mb-5 max-w-[12ch] text-[clamp(34px,4.2vw,52px)] font-bold leading-[1.04] tracking-[-.03em]">
            Pick up right where you left off.
          </h1>
          <p className="max-w-[34ch] text-[17px] text-brand-soft">
            Log in to pick up where you left off, or create an account in under a minute.
          </p>
        </div>
        <Mark className="-right-[70px] -bottom-[60px] w-[400px] opacity-[.14]" />
      </aside>
      <main className="flex items-start justify-center px-5 pb-10 pt-7 min-[861px]:items-center min-[861px]:p-10 min-[861px]:px-6">
        <div className="w-full max-w-[420px]">
          {showTabs && (
            <nav aria-label="Account" className="mb-8 grid grid-cols-2 rounded-xl border border-line bg-surface p-1">
              <Link className={tab} href="/login" aria-current={path === '/login' ? 'page' : undefined}>Log in</Link>
              <Link className={tab} href="/signup" aria-current={path === '/signup' ? 'page' : undefined}>Sign up</Link>
            </nav>
          )}
          {children}
          <p className="mt-5 text-center text-sm text-muted">
            <Link className={ui.link + ' text-ink'} href="/about">About us</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
