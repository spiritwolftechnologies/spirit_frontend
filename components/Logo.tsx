export default function Logo({ className = '' }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="ATLAS logo"
      className={`aspect-[1200/320] shrink-0 bg-[url('/logo.png')] bg-contain bg-center bg-no-repeat ${className}`}
    />
  );
}
