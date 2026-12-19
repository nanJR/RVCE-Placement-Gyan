import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Check, CircleDashed, Minus, X } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { applications, driveMeta, fmtDate, getDrive, getProfile } from "@/lib/placements";
import { postsForCompany } from "@/lib/posts";
import { scoreDrive, WEIGHTS, type Match } from "@/lib/scoring";
import { Button, Card, Tag, categoryTone, cx } from "@/components/ui";
import { ScoreBar, bandTone } from "@/components/fit";
import { Coach } from "./Coach";
import { coach, markApplied } from "../actions";

export const maxDuration = 60;

export default async function FitDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const user = await requireUser({ finalYear: true });
  const [stored, drive] = await Promise.all([getProfile(user.id), Number.isInteger(id) ? getDrive(id) : null]);
  if (!drive) notFound();
  if (!stored) redirect("/placements");

  const fit = scoreDrive(stored.profile, drive, user.programme_code);
  const [posts, applied] = await Promise.all([postsForCompany(drive.company, 4), applications(user.id)]);
  const application = applied.find((a) => a.drive_id === drive.id);

  const breakdown = [
    { label: "Required skills", weight: WEIGHTS.must, value: fit.parts.must },
    { label: "Preferred skills", weight: WEIGHTS.nice, value: fit.parts.nice },
    { label: "Backed by projects or internships", weight: WEIGHTS.project, value: fit.parts.project },
    { label: "CGPA headroom and internship", weight: WEIGHTS.profile, value: fit.parts.profile },
  ];

  return (
    <>
      <Link href="/placements" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft aria-hidden className="size-4" /> All companies
      </Link>

      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap gap-1.5">
            <Tag tone={categoryTone(drive.category)}>{drive.category}</Tag>
            {drive.offer_type !== "Regular" && <Tag>{drive.offer_type}</Tag>}
            <Tag tone={bandTone(fit.band)}>{fit.band}</Tag>
          </div>
          <h1 className="text-[2rem] font-bold leading-tight">
            {drive.company} <span className="font-semibold text-muted">· {drive.role}</span>
          </h1>
          <p className="mt-1 font-mono text-sm text-muted">Drive {driveMeta(drive, (d) => fmtDate(d, { day: "numeric", month: "long", year: "numeric" }))}</p>
          {drive.summary && <p className="mt-3 max-w-[65ch]">{drive.summary}</p>}
        </div>
        {fit.score != null && (
          <Card className="w-full p-4 sm:w-60">
            <p className="mb-1 font-mono text-xs uppercase tracking-[0.1em] text-muted">Fit score</p>
            <p className="font-display text-4xl font-bold">{fit.score}<span className="text-lg text-muted">/100</span></p>
            <div className="mt-2"><ScoreBar score={fit.score} tone={bandTone(fit.band)} showValue={false} /></div>
          </Card>
        )}
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-3 font-display text-lg font-bold">Eligibility</h2>
            <ul className="grid gap-2 sm:grid-cols-3">
              {fit.checks.map((c) => (
                <li key={c.label} className={cx("rounded-lg border p-3", c.ok === false ? "tone-rose border-line bg-[var(--t-fill)] text-[var(--t-on)]" : c.ok === null ? "tone-amber border-line bg-[var(--t-fill)] text-[var(--t-on)]" : "border-line-soft")}>
                  <p className="flex items-center gap-1.5 font-semibold">
                    {c.ok === true ? <Check aria-hidden className="size-4 text-[var(--green)]" /> : c.ok === false ? <X aria-hidden className="size-4" /> : <CircleDashed aria-hidden className="size-4" />}
                    {c.label}
                  </p>
                  <p className="text-sm opacity-85">{c.detail}</p>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="overflow-hidden">
            <h2 className="px-5 pb-3 pt-5 font-display text-lg font-bold">What the company asks for</h2>
            <div className="overflow-x-auto">
              <table className="data-table min-w-[560px]">
                <thead>
                  <tr><th scope="col">Skill</th><th scope="col">Status</th><th scope="col">Where your resume shows it</th></tr>
                </thead>
                <tbody>
                  {fit.must.map((m) => <MatchRow key={`m-${m.skill}`} m={m} required />)}
                  {fit.nice.map((m) => <MatchRow key={`n-${m.skill}`} m={m} />)}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-1 font-display text-lg font-bold">How the score adds up</h2>
            <p className="mb-4 text-sm text-muted">A fixed formula, so the same resume always gets the same score. Internship evidence counts 1.0, a project 0.8, a certificate 0.7 and a skills list 0.5. A related skill gets half.</p>
            <ul className="space-y-2.5">
              {breakdown.map((b) => (
                <li key={b.label} className="grid grid-cols-[minmax(0,1fr)_120px_56px] items-center gap-3 text-sm">
                  <span>{b.label} <span className="font-mono text-xs text-muted">×{b.weight}</span></span>
                  <span className="h-2.5 overflow-hidden rounded-full border-0 bg-surface-2"><span className="block h-full rounded-full bg-primary" style={{ width: `${Math.round(b.value * 100)}%` }} /></span>
                  <span className="text-right font-mono font-semibold">{Math.round(b.value * b.weight * 100)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-2 font-display text-lg font-bold">Honest tweaks</h2>
            <Coach run={coach.bind(null, drive.id)} />
          </Card>

          <Card className="p-5">
            <h2 className="mb-1 font-display text-lg font-bold">Applied?</h2>
            {application ? (
              <form action={markApplied.bind(null, drive.id)}>
                <p className="mb-3 text-sm">You marked this as applied with <b>{application.file_name}</b> on {fmtDate(application.created_at)}.</p>
                <Button variant="quiet" name="undo" value="1" className="min-h-9 text-sm">Undo</Button>
              </form>
            ) : (
              <form action={markApplied.bind(null, drive.id)}>
                <p className="mb-3 text-sm text-muted">Keep track of which resume version went to which company.</p>
                <Button variant="secondary" disabled={fit.eligible === false}>Mark as applied</Button>
                <p className="mt-2 font-mono text-xs text-muted">Saves {stored.file_name} as the version sent.</p>
              </form>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-2 font-display text-lg font-bold">From seniors who went here</h2>
            {posts.length === 0 ? (
              <p className="text-sm text-muted">No posts about {drive.company} yet.</p>
            ) : (
              <ul className="divide-y divide-line-soft">
                {posts.map((p) => (
                  <li key={p.id}>
                    <Link prefetch={false} href={`/posts/${p.id}`} className="block py-2.5 hover:underline">
                      <span className="text-sm font-semibold">{p.author_name} · {p.role}</span>
                      <span className="block font-mono text-xs text-muted">{p.year} · {p.category} · {p.programme_code}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </aside>
      </div>
    </>
  );
}

function MatchRow({ m, required = false }: { m: Match; required?: boolean }) {
  const Icon = m.status === "met" ? Check : m.status === "partial" ? Minus : X;
  const tone = m.status === "met" ? "green" : m.status === "partial" ? "amber" : "rose";
  return (
    <tr>
      <td>
        <span className="font-semibold">{m.skill}</span>
        <span className="block text-xs text-muted">{required ? "Required" : "Preferred"}</span>
      </td>
      <td>
        <Tag tone={tone}><Icon aria-hidden className="size-3.5" />{m.status === "met" ? "Shown" : m.status === "partial" ? (m.via && m.via !== m.skill ? `Related: ${m.via}` : m.type === "certification" ? "Certificate only" : "Listed only") : "Not found"}</Tag>
      </td>
      <td className="text-sm">
        {m.evidence ? (
          <>
            <q className="text-ink">{m.evidence}</q>
            <span className="block font-mono text-xs text-muted">{m.type}</span>
          </>
        ) : (
          <span className="text-muted">Nothing on your resume shows this.</span>
        )}
      </td>
    </tr>
  );
}
