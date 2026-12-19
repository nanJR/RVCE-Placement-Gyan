/** Wordmark: an open-book glyph drawn in two strokes, plus the name. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" aria-hidden className="size-8 shrink-0">
        <rect x="1" y="1" width="30" height="30" rx="7" fill="var(--mark)" stroke="var(--line)" strokeWidth="2" />
        <path d="M7 10.5c3-1.4 6-1.2 9 .8v11c-3-2-6-2.2-9-.8z" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M25 10.5c-3-1.4-6-1.2-9 .8v11c3-2 6-2.2 9-.8z" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
      <span className="leading-none">
        <span className="block font-display text-[1.08rem] font-bold tracking-tight">Placement Gyan</span>
        <span className="block font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted">RV College of Engineering</span>
      </span>
    </span>
  );
}
