// Shared Tailwind class strings (kept as full literals so Tailwind can detect them).

/** Auth screens (login, signup, verify, forgot, reset) */
export const ui = {
  view: 'motion-safe:animate-rise',
  h2: 'mb-2 text-[30px] font-bold leading-[1.15] tracking-[-.02em]',
  sub: 'mb-7 text-muted',
  btnBase:
    'inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2.5 rounded-[10px] border px-4 py-3 text-[15px] font-semibold no-underline disabled:cursor-not-allowed disabled:opacity-55 [&_svg]:size-[18px] [&_svg]:flex-none',
  btn: 'inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2.5 rounded-[10px] border border-line bg-surface px-4 py-3 text-[15px] font-semibold text-ink no-underline hover:border-muted disabled:cursor-not-allowed disabled:opacity-55 [&_svg]:size-[18px] [&_svg]:flex-none',
  btnPrimary:
    'mt-2 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[10px] border border-primary bg-primary px-4 py-3 text-[15px] font-semibold text-primary-fg no-underline hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-55',
  field: 'mb-[18px]',
  label: 'mb-1.5 block text-sm font-semibold',
  input:
    'min-h-[46px] w-full rounded-[10px] border border-line bg-surface px-3.5 py-3 text-ink placeholder:text-muted placeholder:opacity-70 aria-[invalid=true]:border-danger',
  err: 'mt-1.5 text-[13px] text-danger',
  errForm: 'mb-2 text-[13px] text-danger',
  hint: 'mt-1.5 text-[13px] text-muted',
  link: 'cursor-pointer font-semibold underline underline-offset-[3px]',
  check: 'm-0 flex items-start gap-2.5 text-sm font-normal',
  checkInput: 'mt-[3px] size-[18px] flex-none accent-primary',
};

/** Home / onboarding / analysis ("atlas flow") screens */
export const flow = {
  page: 'min-h-screen bg-bg p-[clamp(22px,5vw,64px)] text-[#292e30]',
  top: 'mx-auto mb-[34px] flex max-w-[1120px] items-center justify-between gap-4',
  wordmark: 'text-[22px] font-extrabold tracking-[.22em] text-brand',
  card: 'mx-auto max-w-[900px] rounded-3xl border border-[rgba(41,46,48,.12)] bg-[#fffdf8] p-[clamp(22px,4vw,42px)] shadow-[0_18px_60px_rgba(41,46,48,.08)]',
  eyebrow: 'font-extrabold uppercase tracking-[.16em] text-[#547c70]',
  h1: 'mb-2.5 text-[clamp(28px,4vw,42px)] font-bold leading-[1.12] text-[#292e30]',
  lead: 'mb-[26px] leading-[1.6] text-[#68716e]',
  cta: 'flex flex-wrap gap-2.5',
  btn: 'inline-flex cursor-pointer rounded-full border border-[#547c70] bg-[#547c70] px-5 py-3 font-bold text-white no-underline disabled:cursor-wait disabled:opacity-55',
  btnSecondary:
    'inline-flex cursor-pointer rounded-full border border-[#547c70] bg-transparent px-5 py-3 font-bold text-[#547c70] no-underline disabled:cursor-wait disabled:opacity-55',
  steps: 'mb-7 mt-[22px] flex gap-2',
  dot: 'h-1.5 flex-1 rounded-full bg-[#e7e2d8]',
  dotActive: 'h-1.5 flex-1 rounded-full bg-[#547c70]',
  grid: 'grid grid-cols-1 gap-4 min-[651px]:grid-cols-2',
  field: 'flex flex-col gap-[7px]',
  fieldFull: 'flex flex-col gap-[7px] min-[651px]:col-span-full',
  label: 'text-sm font-semibold text-[#292e30]',
  input:
    'w-full rounded-[11px] border border-[#d8d4ca] bg-white px-[13px] py-3 text-[#292e30] focus:outline-2 focus:outline-offset-1 focus:outline-[#547c70]',
  textarea:
    'min-h-[92px] w-full resize-y rounded-[11px] border border-[#d8d4ca] bg-white px-[13px] py-3 text-[#292e30] focus:outline-2 focus:outline-offset-1 focus:outline-[#547c70]',
  checks: 'flex flex-wrap gap-2.5',
  checkLabel: 'flex items-center gap-[7px] rounded-full border border-[#ded9cf] px-3 py-[9px] font-medium',
  actions: 'mt-7 flex flex-wrap justify-between gap-3 max-[650px]:[&>button]:flex-1',
  error: 'mt-3 min-h-[22px] text-[#b42318]',
  report:
    'mt-6 rounded-2xl border border-[#e1dbcf] bg-[#f3f0e8] p-[22px] leading-[1.6] [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:text-[1.17em] [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-[22px]',
  backdrop: 'fixed inset-0 z-[10000] flex items-center justify-center overflow-auto bg-[rgba(25,31,29,.56)] p-[18px]',
  modal:
    'max-h-[94vh] w-[min(900px,100%)] overflow-auto rounded-3xl bg-[#fdfbf6] p-[clamp(20px,4vw,38px)] shadow-[0_24px_90px_rgba(0,0,0,.28)]',
};
