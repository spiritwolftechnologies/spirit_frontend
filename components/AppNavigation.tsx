'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';

const links = [
  ['/analysis', 'Analysis'],
  ['/workspace', 'Command centre'],
  ['/knowledge', 'Knowledge base'],
  ['/scenarios', 'Scenarios'],
] as const;

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return <Link href={href} aria-current={active ? 'page' : undefined} className={`rounded-full px-3 py-2 text-sm font-semibold transition ${active ? 'bg-[#eaf1eb] text-[#25483d]' : 'text-[#52645a] hover:bg-[#f0f4ef]'}`}>{label}</Link>;
}

export default function AppNavigation() {
  const pathname = usePathname();
  const { session, logout } = useAuth();
  return <header className="sticky top-0 z-30 border-b border-[#e5e9e3] bg-[#f8f9f6]/95 backdrop-blur-xl">
    <div className="mx-auto flex min-h-[68px] max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6 lg:px-8">
      <Link href="/analysis" className="flex min-w-0 items-center gap-2.5" aria-label="ATLAS analysis">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#25483d] text-lg font-bold text-white">A</span>
        <span className="text-[15px] font-extrabold tracking-[.16em] text-[#25483d] sm:text-base">ATLAS</span>
      </Link>
      <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
        {links.map(([href, label]) => <NavLink key={href} href={href} label={label} active={pathname === href} />)}
      </nav>
      <div className="hidden items-center gap-3 sm:flex">
        <span className="max-w-36 truncate text-sm text-[#66736b]">{session?.name}</span>
        <button type="button" onClick={() => void logout()} className="rounded-full border border-[#dce3dc] bg-white px-4 py-2 text-sm font-semibold text-[#46584d]">Sign out</button>
      </div>
      <details className="group relative ml-auto md:hidden">
        <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-[#dce3dc] bg-white px-4 py-2 text-sm font-semibold text-[#46584d] [&::-webkit-details-marker]:hidden"><span aria-hidden="true">☰</span><span>Menu</span></summary>
        <nav aria-label="Mobile navigation" className="absolute right-0 top-[calc(100%+8px)] z-40 grid min-w-52 gap-1 rounded-2xl border border-[#e1e8e0] bg-white p-2 shadow-xl">
          {links.map(([href, label]) => <NavLink key={href} href={href} label={label} active={pathname === href} />)}
          <span className="truncate border-t border-[#edf0eb] px-3 pt-2 text-xs text-[#68716e]">{session?.name}</span>
          <button type="button" onClick={() => void logout()} className="rounded-lg px-3 py-2 text-left text-sm font-semibold text-[#46584d] hover:bg-[#f0f4ef]">Sign out</button>
        </nav>
      </details>
    </div>
  </header>;
}
