/** Decorative brand mark, drawn as a CSS mask so it takes the surrounding brand color. */
export default function Mark({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute aspect-[360/377] bg-brand-soft mask-[url('/mark.svg')] mask-contain mask-center mask-no-repeat ${className}`}
    />
  );
}
