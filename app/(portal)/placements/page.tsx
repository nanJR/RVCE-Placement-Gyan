import Link from "next/link";
import { Check, CircleCheckBig, ListChecks, Send, Trash2, TrendingUp } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { applications, fmtDate, getProfile, publishedDrives, RESUME_DAYS } from "@/lib/placements";
import { rankDrives, type FitResult } from "@/lib/scoring";
import { programmeName } from "@/lib/programmes";
import { AiNote, Button, Card, Empty, PageTitle, StatTile, Tag, categoryTone, type Tone } from "@/components/ui";
import { ScoreBar, bandTone } from "@/components/fit";
import { UploadForm } from "./UploadForm";
import { removeResume } from "./actions";

export const metadata = { title: "My placements" };
export const maxDuration = 60;

export default async function PlacementsPage() {
  const user = await requireUser({ finalYear: true });
  const stored = await getProfile(user.id);

  if (!stored) {
    return (
      <>
        <PageTitle
          eyebrow="For final-years"
          title="My"
          mark="placements"
          lead="Upload your resume once. Every on-campus drive is checked for eligibility first, then ranked by how well your resume backs up what the company asks for."
        />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card className="p-5 md:p-6">
            <UploadForm />
          </Card>
          <Card className="p-5 text-sm">
            <h2 className="mb-2 font-display text-base font-bold">How the ranking works</h2>
            <ol className="list-decimal space-y-2 pl-5 text-muted">
              <li><b className="text-ink">Reading:</b> the AI lists your skills and quotes the exact line each one comes from. A skill it can&apos;t quote is dropped.</li>
              <li><b className="text-ink">Eligibility:</b> CGPA cut-off, programme and backlogs, checked first. If you&apos;re not eligible, you see why, and no score.</li>
              <li><b className="text-ink">Fit score:</b> a fixed formula, not the AI. Skills used in an internship count more than skills only listed.</li>
            </ol>
          </Card>
        </div>
      </>
    );
  }

  const { profile } = stored;
  const [drives, applied] = await Promise.all([publishedDrives(), applications(user.id)]);
  const ranked = rankDrives(profile, drives, user.programme_code);
  const appliedIds = new Set(applied.map((a) => a.drive_id));
  const eligible = ranked.filter((r) => r.fit.eligible !== false);
  const notEligible = ranked.filter((r) => r.fit.eligible === false);
  const byType = (t: string) => profile.skills.filter((s) => s.type === t);

  return (
    <>
      <PageTitle
        eyebrow="For final-years"
        title="My"
        mark="placements"
        lead={`${drives.length} on-campus drives, eligibility first, then fit.`}
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={ListChecks} tone="indigo" value={`${eligible.length}/${ranked.length}`} label="Eligible drives" />
        <StatTile icon={CircleCheckBig} tone="green" value={eligible.filter((r) => r.fit.band === "Strong fit").length} label="Strong fits" />
        <StatTile icon={TrendingUp} tone="teal" value={eligible[0]?.fit.score ?? "None"} label={eligible[0] ? `Best: ${eligible[0].drive.company}` : "Best score"} />
        <StatTile icon={Send} tone="plum" value={appliedIds.size} label="Applied" />
      </div>

      <Card className="mb-6 grid grid-cols-1 gap-5 p-5 md:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="font-display text-lg font-bold">{stored.file_name}</h2>
            <span className="font-mono text-xs text-muted">auto-deletes {fmtDate(stored.expires_at)} ({RESUME_DAYS} days)</span>
          </div>
          <dl className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <div><dt className="inline text-muted">CGPA </dt><dd className="inline font-semibold">{profile.cgpa ?? "not found"}</dd></div>
            <div><dt className="inline text-muted">Programme </dt><dd className="inline font-semibold">{programmeName(user.programme_code) || "not set"}</dd></div>
            <div><dt className="inline text-muted">Backlogs </dt><dd className="inline font-semibold">{profile.backlogs ?? "none listed"}</dd></div>
          </dl>
          <SkillRow label="Used in internships" tone="green" skills={byType("internship").map((s) => s.name)} />
          <SkillRow label="Used in projects" tone="teal" skills={byType("project").map((s) => s.name)} />
          <SkillRow label="Certified" tone="indigo" skills={byType("certification").map((s) => s.name)} />
          <SkillRow label="Listed only" tone="gray" skills={byType("listed").map((s) => s.name)} />
          <div className="mt-3"><AiNote method={stored.method} /></div>
        </div>
        <div className="space-y-3 md:border-l md:border-line-soft md:pl-5">
          <UploadForm compact />
          <form action={removeResume}>
            <Button variant="quiet" className="min-h-9 px-3 text-sm">
              <Trash2 aria-hidden className="size-4" /> Delete my resume data now
            </Button>
          </form>
        </div>
      </Card>

      <h2 className="mb-3 font-display text-xl font-bold">Companies you can apply to</h2>
      {eligible.length === 0 ? (
        <Empty title="No drives you're eligible for right now">New drives appear here as the placement cell adds them.</Empty>
      ) : (
        <>
        <ol className="space-y-3 md:hidden">
          {eligible.map(({ drive, fit }, i) => (
            <li key={drive.id}>
              <Link prefetch={false} href={`/placements/${drive.id}`} className="press block rounded-xl border border-line bg-surface p-4 shadow-flat">
                <div className="mb-1 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold"><span className="mr-1.5 font-mono text-sm text-muted">{i + 1}</span>{drive.company}</p>
                    <p className="text-sm text-muted">{drive.role}</p>
                  </div>
                  <Tag tone={bandTone(fit.band)}>{fit.band}</Tag>
                </div>
                <div className="my-2"><ScoreBar score={fit.score} tone={bandTone(fit.band)} /></div>
                <p className="flex flex-wrap items-center gap-1.5 font-mono text-xs text-muted">
                  <Tag tone={categoryTone(drive.category)}>{drive.category}</Tag>
                  {fmtDate(drive.drive_date)} · {drive.ctc_band}
                  {appliedIds.has(drive.id) && <> · applied</>}
                </p>
              </Link>
            </li>
          ))}
        </ol>
        <Card className="hidden overflow-hidden md:block">
          <div className="overflow-x-auto">
            <table className="data-table min-w-[720px]">
              <thead>
                <tr>
                  <th scope="col" className="w-10">#</th>
                  <th scope="col">Company</th>
                  <th scope="col">Drive</th>
                  <th scope="col">Fit</th>
                  <th scope="col" className="w-[190px]">Score</th>
                  <th scope="col"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody>
                {eligible.map(({ drive, fit }, i) => (
                  <tr key={drive.id}>
                    <td className="font-mono text-muted">{i + 1}</td>
                    <td>
                      <span className="font-semibold">{drive.company}</span>
                      <span className="block text-sm text-muted">{drive.role}</span>
                    </td>
                    <td className="text-sm">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <Tag tone={categoryTone(drive.category)}>{drive.category}</Tag>
                        {drive.offer_type !== "Regular" && <Tag>{drive.offer_type}</Tag>}
                      </span>
                      <span className="mt-1 block font-mono text-xs text-muted">{fmtDate(drive.drive_date)} · {drive.ctc_band}</span>
                    </td>
                    <td>
                      <Tag tone={bandTone(fit.band)}>{fit.band}</Tag>
                      {appliedIds.has(drive.id) && <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-muted"><Check aria-hidden className="size-3.5" />Applied</span>}
                    </td>
                    <td><ScoreBar score={fit.score} tone={bandTone(fit.band)} /></td>
                    <td className="text-right">
                      <Link prefetch={false} href={`/placements/${drive.id}`} className="press inline-flex min-h-9 items-center rounded-lg border border-line bg-surface px-3 text-sm font-semibold shadow-flat">
                        Why
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        </>
      )}

      {notEligible.length > 0 && (
        <details className="group mt-8">
          <summary className="flex cursor-pointer list-none items-center gap-2 font-display text-lg font-bold">
            <span className="grid size-6 place-items-center rounded-md border border-line text-sm transition-transform group-open:rotate-90" aria-hidden>›</span>
            Not eligible ({notEligible.length})
          </summary>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {notEligible.map(({ drive, fit }) => (
              <li key={drive.id}>
                <Card className="p-4">
                  <p className="font-semibold">{drive.company} <span className="font-normal text-muted">· {drive.role}</span></p>
                  <ul className="mt-1.5 space-y-0.5 text-sm">
                    {fit.checks.filter((c) => c.ok === false).map((c) => (
                      <li key={c.label} className="text-[var(--rose-on)] dark:text-[var(--rose-fill)]">✕ {c.label}: {c.detail}</li>
                    ))}
                  </ul>
                </Card>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

function SkillRow({ label, skills, tone }: { label: string; skills: string[]; tone: Tone }) {
  if (!skills.length) return null;
  return (
    <div className="mb-2 flex flex-wrap items-baseline gap-1.5">
      <span className="mr-1 w-36 shrink-0 text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
      {skills.map((s) => (
        <Tag key={s} tone={tone}>{s}</Tag>
      ))}
    </div>
  );
}
