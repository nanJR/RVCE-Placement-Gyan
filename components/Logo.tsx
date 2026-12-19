/** College seal plus wordmark. The seal is a transparent mask filled with the ink colour, so it
 *  follows light and dark themes without a second image. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden
        className="block size-10 shrink-0 bg-[var(--ink)]"
        style={{ maskImage: "url(/rv-logo.svg)", WebkitMaskImage: "url(/rv-logo.svg)", maskSize: "contain", WebkitMaskSize: "contain", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" }}
      />
      <span className="whitespace-nowrap font-display text-[1.15rem] font-bold leading-none tracking-tight">RVCE Placement Gyan</span>
    </span>
  );
}
