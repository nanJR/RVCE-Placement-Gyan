"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { AlertTriangle, LoaderCircle, Wand2 } from "lucide-react";
import { SECTION_KEYS, SECTION_LABELS, type Flag, type Sections } from "@/lib/post-sections";
import { AiNote, Button, Card, Field, Input, Select, Textarea, cx } from "@/components/ui";
import { draftFromNotes, submitPost, type PostInput } from "./actions";

const PLACEHOLDERS: Record<keyof Sections, string> = {
  selection: "Round 1: online test (aptitude, Excel case). Round 2: group discussion on… Round 3: technical interview…",
  preparation: "What you studied, which notes or books, how long.",
  experience: "How the rounds went, what they focused on.",
  advice: "What a junior should know about this company specifically.",
  tips: "Not about this company: how you handled the pressure, rejections and the long season.",
};

const FLAG_LABEL: Record<Flag["kind"], string> = {
  test_questions: "Test question copied word for word",
  compensation: "Salary or stipend figure",
  personal_info: "Personal details",
  other: "Needs a second look",
};

export function WriteForm({ aiOn, defaultProgramme, programmes, userName }: { aiOn: boolean; defaultProgramme: string; programmes: { code: string; name: string }[]; userName: string }) {
  const year = new Date().getFullYear();
  const [notes, setNotes] = useState("");
  const [form, setForm] = useState<PostInput>({
    category: "Placement",
    company: "",
    role: "",
    location: "",
    year,
    programme: defaultProgramme,
    anonymous: false,
    cgpa: "",
    sections: { selection: "", preparation: "", experience: "", advice: "", tips: "" },
  });
  const [flags, setFlags] = useState<Flag[] | null>(null);
  const [flagMethod, setFlagMethod] = useState<"ai" | "rules">("rules");
  const [message, setMessage] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const [sortedByAi, setSortedByAi] = useState(false);
  const [done, setDone] = useState(false);
  const [sorting, startSort] = useTransition();
  const [sending, startSend] = useTransition();

  const set = <K extends keyof PostInput>(k: K, v: PostInput[K]) => setForm((f) => ({ ...f, [k]: v }));
  const setSection = (k: keyof Sections, v: string) => setForm((f) => ({ ...f, sections: { ...f.sections, [k]: v } }));

  const sort = () =>
    startSort(async () => {
      setMessage(null);
      const res = await draftFromNotes(notes);
      if (res.error || !res.draft) return setMessage({ tone: "error", text: res.error ?? "Something went wrong." });
      const d = res.draft;
      setForm((f) => ({
        ...f,
        company: d.company ?? f.company,
        role: d.role ?? f.role,
        location: d.location ?? f.location,
        category: d.category ?? f.category,
        year: d.year ?? f.year,
        sections: d.sections,
      }));
      setSortedByAi(true);
      setMessage({ tone: "info", text: "Sorted into sections below. Read each one: fix anything the AI got wrong, then send it." });
    });

  const send = (anyway: boolean) =>
    startSend(async () => {
      setMessage(null);
      const res = await submitPost(form, anyway);
      if (res.error) return setMessage({ tone: "error", text: res.error });
      if (res.flags) {
        setFlags(res.flags);
        setFlagMethod(res.method ?? "rules");
        return;
      }
      setDone(true);
    });

  if (done)
    return (
      <Card className="max-w-2xl p-6">
        <h2 className="font-display text-xl font-bold">Sent for review</h2>
        <p className="mt-1 text-muted">The placement cell checks every post before it appears in Gyan. Thanks for helping your juniors.</p>
        <div className="mt-4 flex gap-2">
          <Link href="/" className="font-semibold underline decoration-2 underline-offset-4">Back to Gyan</Link>
        </div>
      </Card>
    );

  const flagsFor = (k: keyof Sections) => flags?.filter((f) => f.section === k || f.section === "any") ?? [];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-6">
        <Card className="p-5">
          <h2 className="mb-1 font-display text-lg font-bold">1. Paste your notes</h2>
          <p className="mb-3 text-sm text-muted">Optional. Rough is fine. Skip this if you&apos;d rather fill the sections yourself.</p>
          <Textarea rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="eg. Kestrel process engg 2025. OA had aptitude + line balancing + control charts. Then tech round with 2 plant engineers, asked about my kaizen project in detail…" aria-label="Your notes" />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button type="button" variant="secondary" onClick={sort} disabled={!aiOn || sorting || notes.trim().length === 0}>
              {sorting ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <Wand2 aria-hidden className="size-4" />}
              {sorting ? "Sorting…" : "Sort into sections"}
            </Button>
            {!aiOn && <span className="text-sm text-muted">The AI isn&apos;t switched on for this site, so fill the sections below.</span>}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-display text-lg font-bold">2. Check the details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company"><Input value={form.company} onChange={(e) => set("company", e.target.value)} required /></Field>
            <Field label="Role"><Input value={form.role} onChange={(e) => set("role", e.target.value)} required /></Field>
            <Field label="Type">
              <Select value={form.category} onChange={(e) => set("category", e.target.value as PostInput["category"])}>
                <option>Placement</option>
                <option>Internship</option>
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Year"><Input type="number" min={2015} max={year + 1} value={form.year} onChange={(e) => set("year", Number(e.target.value))} /></Field>
              <Field label="Location"><Input value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="Bengaluru" /></Field>
            </div>
            <Field label="Programme">
              <Select value={form.programme} onChange={(e) => set("programme", e.target.value)}>
                <option value="" disabled>Choose</option>
                {programmes.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
              </Select>
            </Field>
            <Field label="CGPA" hint="Optional. Juniors find it useful as context.">
              <Input inputMode="decimal" value={form.cgpa} onChange={(e) => set("cgpa", e.target.value)} placeholder="8.2" />
            </Field>
          </div>
          <fieldset className="mt-4">
            <legend className="mb-1.5 text-sm font-semibold">Show as</legend>
            <div className="flex flex-wrap gap-2">
              {[false, true].map((anon) => (
                <label key={String(anon)} className={cx("flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-semibold", form.anonymous === anon ? "border-transparent bg-primary-soft text-primary" : "border-line-soft")}>
                  <input type="radio" name="anon" className="sr-only" checked={form.anonymous === anon} onChange={() => set("anonymous", anon)} />
                  {anon ? "Anonymous" : userName}
                </label>
              ))}
            </div>
          </fieldset>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">3. Your post</h2>
            {sortedByAi && <AiNote method="ai"> · check before sending</AiNote>}
          </div>
          <div className="space-y-5">
            {SECTION_KEYS.map((k) => (
              <div key={k}>
                <Field label={SECTION_LABELS[k] + (k === "selection" ? "" : " (optional)")}>
                  <Textarea rows={k === "selection" ? 5 : 3} value={form.sections[k]} onChange={(e) => setSection(k, e.target.value)} placeholder={PLACEHOLDERS[k]} />
                </Field>
                {flagsFor(k).map((f, i) => (
                  <div key={i} role="alert" className="tone-amber mt-2 flex gap-2.5 rounded-lg border border-line bg-[var(--t-fill)] p-3 text-sm text-[var(--t-on)]">
                    <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
                    <div>
                      <p className="font-semibold">{FLAG_LABEL[f.kind]}: <q>{f.quote}</q></p>
                      <p>{f.suggestion}</p>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {message && (
            <p role={message.tone === "error" ? "alert" : "status"} className={cx("mt-5 text-sm font-semibold", message.tone === "error" ? "text-[var(--rose)]" : "text-muted")}>
              {message.text}
            </p>
          )}
          {flags && flags.length > 0 && (
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line-soft pt-4">
              <AiNote method={flagMethod}> · {flags.length} {flags.length === 1 ? "thing" : "things"} to fix</AiNote>
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button type="button" onClick={() => send(false)} disabled={sending}>
              {sending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
              {flags ? "Check again and send" : "Check and send for review"}
            </Button>
            {flags && flags.length > 0 && (
              <Button type="button" variant="quiet" onClick={() => send(true)} disabled={sending}>
                Send anyway; the reviewer will see these notes
              </Button>
            )}
          </div>
        </Card>
      </div>

      <aside>
        <Card className="p-5 text-sm lg:sticky lg:top-24">
          <h2 className="mb-2 font-display text-base font-bold">What not to post</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-muted">
            <li>Test questions copied word for word. Describe the topic instead (&ldquo;two probability questions&rdquo;).</li>
            <li>Salary, CTC or stipend figures.</li>
            <li>Phone numbers, emails, or names of interviewers.</li>
            <li>Anything covered by an NDA you signed.</li>
          </ul>
          <p className="mt-3 text-muted">An AI check flags these before you send, and the placement cell reviews every post.</p>
        </Card>
      </aside>
    </div>
  );
}
