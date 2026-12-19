"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Wand2 } from "lucide-react";
import type { JdDraft } from "@/lib/ai/jd";
import { AiNote, Button, Card, Field, Input, Select, Textarea } from "@/components/ui";
import { readJd, saveDrive } from "../../actions";

const EMPTY: JdDraft = { company: "", role: "", category: "Placement", offer_type: "Regular", ctc_band: null, min_cgpa: null, max_backlogs: 0, allowed_programmes: [], must_have: [], nice_to_have: [], summary: "", method: "rules" };

export function JdForm({ aiOn, programmes }: { aiOn: boolean; programmes: { code: string; name: string }[] }) {
  const [draft, setDraft] = useState<JdDraft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reading, start] = useTransition();
  const d = draft ?? EMPTY;

  const read = (fd: FormData) =>
    start(async () => {
      setError(null);
      const res = await readJd(fd);
      if (res.error) setError(res.error);
      else if (res.draft) setDraft(res.draft);
    });

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <h2 className="mb-3 font-display text-lg font-bold">1. The job description</h2>
        <form action={read} className="space-y-3">
          <Textarea name="text" rows={7} placeholder="Paste the JD text here…" aria-label="JD text" />
          <div className="flex flex-wrap items-center gap-3">
            <label className="block min-w-0 max-w-full text-sm">
              <span className="mr-2 font-semibold">or a PDF</span>
              <input type="file" name="file" accept="application/pdf,.pdf" className="block max-w-full text-sm file:mr-2 file:rounded-md file:border-2 file:border-line file:bg-surface file:px-3 file:py-1.5 file:font-semibold" />
            </label>
          </div>
          <Button type="submit" variant="secondary" disabled={reading}>
            {reading ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <Wand2 aria-hidden className="size-4" />}
            {reading ? "Reading the JD…" : aiOn ? "Fill the rules from this JD" : "Pick out skills and CGPA"}
          </Button>
          {error && <p role="alert" className="text-sm font-semibold text-[var(--rose)]">{error}</p>}
        </form>
      </Card>

      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold">2. Check the rules</h2>
          {draft && <AiNote method={draft.method}> · check every field</AiNote>}
        </div>
        {/* key resets the uncontrolled inputs whenever a new draft arrives */}
        <form key={JSON.stringify(draft)} action={saveDrive} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company"><Input name="company" defaultValue={d.company} required /></Field>
            <Field label="Role"><Input name="role" defaultValue={d.role} required /></Field>
            <Field label="Type">
              <Select name="category" defaultValue={d.category}><option>Placement</option><option>Internship</option></Select>
            </Field>
            <Field label="Offer category">
              <Select name="offer_type" defaultValue={d.offer_type}><option>Regular</option><option>Dream</option><option>Open Dream</option></Select>
            </Field>
            <Field label="Pay band" hint="A band, never the exact figure."><Input name="ctc_band" defaultValue={d.ctc_band ?? ""} placeholder="6-9 LPA" /></Field>
            <Field label="Drive date"><Input type="date" name="drive_date" /></Field>
            <Field label="Minimum CGPA"><Input name="min_cgpa" inputMode="decimal" defaultValue={d.min_cgpa ?? ""} placeholder="Leave empty if none" /></Field>
            <Field label="Max active backlogs"><Input type="number" min={0} name="max_backlogs" defaultValue={d.max_backlogs} /></Field>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Eligible programmes</legend>
            <div className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
              {programmes.map((p) => (
                <label key={p.code} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="programmes" value={p.code} defaultChecked={d.allowed_programmes.includes(p.code)} className="size-4 accent-[var(--primary)]" />
                  {p.name}
                </label>
              ))}
            </div>
          </fieldset>
          <Field label="Required skills" hint="Comma separated."><Input name="must_have" defaultValue={d.must_have.join(", ")} /></Field>
          <Field label="Preferred skills" hint="Comma separated."><Input name="nice_to_have" defaultValue={d.nice_to_have.join(", ")} /></Field>
          <Field label="About the role" hint="Two sentences students will see."><Textarea name="summary" rows={2} defaultValue={d.summary} /></Field>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" name="publish" value="1">Publish drive</Button>
            <Button type="submit" name="publish" value="0" variant="secondary">Save as draft</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
