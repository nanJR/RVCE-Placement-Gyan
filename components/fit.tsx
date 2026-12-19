import type { FitResult } from "@/lib/scoring";
import { cx, type Tone } from "./ui";

export const bandTone = (b: FitResult["band"]): Tone =>
  b === "Strong fit" ? "green" : b === "Good fit" ? "teal" : b === "Stretch" ? "amber" : b === "Not eligible" ? "rose" : "gray";

export function ScoreBar({ score, tone, showValue = true }: { score: number | null; tone: Tone; showValue?: boolean }) {
  if (score == null) return <span className="text-sm text-muted">No score</span>;
  return (
    <div className="flex items-center gap-2.5">
      <div className={cx(`tone-${tone}`, "h-3 flex-1 overflow-hidden rounded-sm border-[1.5px] border-line bg-surface-2")} role="img" aria-label={`Fit score ${score} out of 100`}>
        <div className="h-full bg-[var(--t-solid)]" style={{ width: `${score}%` }} />
      </div>
      {showValue && <span className="w-8 text-right font-mono text-sm font-semibold">{score}</span>}
    </div>
  );
}
