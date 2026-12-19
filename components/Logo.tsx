/** The RV seal as a transparent mask filled with the ink colour, so it follows light and
 *  dark themes without a second image. Size it with a className such as "size-10". */
export function LogoMark({ className = "size-10" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`block shrink-0 bg-[var(--ink)] ${className}`}
      style={{ maskImage: "url(/rv-logo.svg)", WebkitMaskImage: "url(/rv-logo.svg)", maskSize: "contain", WebkitMaskSize: "contain", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskPosition: "center", WebkitMaskPosition: "center" }}
    />
  );
}

/** Seal plus wordmark, for the top bar. */
export function Logo() {
  return (
    <span className="flex items-center gap-2 sm:gap-3">
      <LogoMark className="size-8 sm:size-11" />
      <span className="whitespace-nowrap text-[0.9rem] font-bold leading-none tracking-tight sm:border-l sm:border-line sm:pl-3 sm:text-[1.15rem]">RVCE Placement Gyan</span>
    </span>
  );
}
