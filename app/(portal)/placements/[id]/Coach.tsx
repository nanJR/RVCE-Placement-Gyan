"use client";

import { useState, useTransition } from "react";
import { LoaderCircle } from "lucide-react";
import type { CoachState } from "../actions";
import { AiNote, Button } from "@/components/ui";

export function Coach({ run }: { run: () => Promise<CoachState> }) {
  const [state, setState] = useState<CoachState | null>(null);
  const [pending, start] = useTransition();

  if (!state)
    return (
      <div>
        <p className="mb-3 text-sm text-muted">Specific, honest changes for this role. It never suggests adding something your resume doesn&apos;t show.</p>
        <Button variant="secondary" disabled={pending} onClick={() => start(async () => setState(await run()))}>
          {pending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
          {pending ? "Thinking…" : "Suggest resume tweaks"}
        </Button>
      </div>
    );

  if (state.error) return <p className="text-sm font-semibold text-[var(--rose)]">{state.error}</p>;

  return (
    <div>
      <ol className="space-y-3">
        {state.tweaks?.map((t, i) => (
          <li key={i} className="flex gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-md border border-transparent bg-primary-soft text-primary font-mono text-xs font-bold text-ink">{i + 1}</span>
            <div>
              <p className="font-semibold">{t.title}</p>
              <p className="text-sm text-muted">{t.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      {state.method && <div className="mt-4"><AiNote method={state.method} /></div>}
    </div>
  );
}
