"use client";

import { useActionState, useState } from "react";
import { FileUp, LoaderCircle } from "lucide-react";
import { uploadResume, type UploadState } from "./actions";
import { Button, cx } from "@/components/ui";

export function UploadForm({ compact = false }: { compact?: boolean }) {
  const [state, action, pending] = useActionState<UploadState, FormData>(uploadResume, {});
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <form action={action} className={cx(!compact && "space-y-4")}>
      <label
        className={cx(
          "flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed border-line bg-surface-2 transition-colors hover:bg-surface",
          compact ? "px-4 py-3" : "px-5 py-6",
        )}
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-lg border-2 border-line bg-surface shadow-flat">
          <FileUp aria-hidden className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold">{fileName ?? (compact ? "Choose a new PDF" : "Choose your resume (PDF)")}</span>
          <span className="block text-sm text-muted">Up to 4 MB. Read in memory, never saved.</span>
        </span>
        <input
          type="file"
          name="resume"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
        />
      </label>

      <div className={cx("flex flex-wrap items-center gap-2", compact && "mt-3")}>
        <Button type="submit" disabled={pending || !fileName}>
          {pending ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
          {pending ? "Reading your resume…" : compact ? "Replace resume" : "Rank companies for me"}
        </Button>
        {!compact && (
          <Button type="submit" name="sample" value="1" variant="secondary" disabled={pending}>
            Try a sample resume
          </Button>
        )}
      </div>
      {pending && <p className="mt-2 text-sm text-muted">This takes 10 to 30 seconds.</p>}
      {state.error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-[var(--rose)]">
          {state.error}
        </p>
      )}
    </form>
  );
}
