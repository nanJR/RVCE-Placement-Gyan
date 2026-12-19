import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { allDrives, fmtDate } from "@/lib/placements";
import { SECTION_KEYS, SECTION_LABELS } from "@/lib/ai/post";
import type { Post } from "@/lib/posts";
import type { Programme } from "@/lib/programmes";
import { Button, ButtonLink, Card, Empty, PageTitle, Tag, categoryTone, cx } from "@/components/ui";
import { reviewPost, setDriveStatus, setProgrammeStatus } from "./actions";

export const metadata = { title: "Placement cell" };

const TABS = [
  { id: "review", label: "Review queue" },
  { id: "drives", label: "Drives" },
  { id: "programmes", label: "Programmes" },
] as const;

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireUser({ admin: true });
  const tab = (await searchParams).tab ?? "review";
  const pending = await query<Post>(
    "select p.*, pr.name as programme_name, pr.degree from posts p join programmes pr on pr.code = p.programme_code where p.status = 'pending' order by p.created_at",
  );

  return (
    <>
      <PageTitle eyebrow="Admin" title="Placement" mark="cell" lead="Review posts before they go live, add drives from JDs, and choose which programmes are open." />
      <nav aria-label="Admin sections" className="mb-6 flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-full bg-surface-2 p-1">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/admin?tab=${t.id}`}
            aria-current={tab === t.id ? "page" : undefined}
            className={cx("shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-sm", tab === t.id ? "bg-surface font-semibold text-primary shadow-flat" : "text-muted hover:text-ink")}
          >
            {t.label}
            {t.id === "review" && pending.length > 0 && <span className="ml-2 rounded-full bg-primary px-1.5 font-mono text-xs text-on-primary">{pending.length}</span>}
          </Link>
        ))}
      </nav>
      {tab === "drives" ? <Drives /> : tab === "programmes" ? <Programmes /> : <Queue posts={pending} />}
    </>
  );
}

function Queue({ posts }: { posts: Post[] }) {
  if (!posts.length) return <Empty title="Nothing to review">New posts from seniors will appear here.</Empty>;
  return (
    <ul className="space-y-4">
      {posts.map((p) => (
        <li key={p.id}>
          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <Tag tone={categoryTone(p.category)}>{p.category}</Tag>
                  <span className="font-mono text-xs text-muted">{p.year} · {p.programme_code} · by {p.author_name}</span>
                </div>
                <h2 className="font-display text-lg font-bold">{p.company} <span className="font-semibold text-muted">· {p.role}</span></h2>
              </div>
              <form action={reviewPost.bind(null, p.id)} className="flex gap-2">
                <Button name="decision" value="publish" className="min-h-10">Publish</Button>
                <Button name="decision" value="reject" variant="danger" className="min-h-10">Reject</Button>
              </form>
            </div>

            {p.flags.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {p.flags.map((f, i) => (
                  <li key={i} className="tone-amber flex gap-2.5 rounded-lg border border-line bg-[var(--t-fill)] p-3 text-sm text-[var(--t-on)]">
                    <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
                    <span><b>AI flag in {f.section === "any" ? "post" : SECTION_LABELS[f.section].toLowerCase()}:</b> <q>{f.quote}</q>. {f.suggestion}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 font-mono text-xs text-muted">No AI flags</p>
            )}

            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-semibold underline decoration-2 underline-offset-4">Read the post</summary>
              <div className="mt-3 space-y-3 border-l border-line-soft pl-4 text-sm">
                {SECTION_KEYS.filter((k) => p.sections[k]).map((k) => (
                  <div key={k}>
                    <p className="font-semibold">{SECTION_LABELS[k]}</p>
                    <p className="text-muted">{p.sections[k]}</p>
                  </div>
                ))}
              </div>
            </details>
          </Card>
        </li>
      ))}
    </ul>
  );
}

async function Drives() {
  const drives = await allDrives();
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted">Students see published drives on their My placements page.</p>
        <ButtonLink href="/admin/drives/new">Add a drive from a JD</ButtonLink>
      </div>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table min-w-[760px]">
            <thead>
              <tr><th scope="col">Company</th><th scope="col">Date</th><th scope="col">Rules</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {drives.map((d) => (
                <tr key={d.id}>
                  <td><span className="font-semibold">{d.company}</span><span className="block text-sm text-muted">{d.role}</span></td>
                  <td className="font-mono text-sm">{fmtDate(d.drive_date)}</td>
                  <td className="text-sm">
                    CGPA {d.min_cgpa ?? "any"} · {d.allowed_programmes.length === 16 ? "all B.E." : d.allowed_programmes.join(", ")}
                    <span className="block text-xs text-muted">Needs {d.must_have.join(", ") || "nothing listed"}</span>
                  </td>
                  <td><Tag tone={d.status === "published" ? "green" : "gray"}>{d.status === "published" ? "Published" : "Draft"}</Tag></td>
                  <td>
                    <form action={setDriveStatus.bind(null, d.id)} className="flex justify-end gap-1.5">
                      <Button name="status" value={d.status === "published" ? "draft" : "published"} variant="secondary" className="min-h-9 px-3 text-sm">
                        {d.status === "published" ? "Unpublish" : "Publish"}
                      </Button>
                      <Button name="delete" value="1" variant="quiet" className="min-h-9 px-3 text-sm">Delete</Button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

async function Programmes() {
  const rows = await query<Programme & { posts: number }>(
    "select pr.*, (select count(*)::int from posts p where p.programme_code = pr.code and p.status = 'published') as posts from programmes pr order by sort",
  );
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="data-table min-w-[620px]">
          <thead>
            <tr><th scope="col">Programme</th><th scope="col">Degree</th><th scope="col">Posts</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Switch</span></th></tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.code}>
                <td className="font-semibold">{p.name}</td>
                <td className="font-mono text-sm">{p.degree}</td>
                <td className="font-mono text-sm">{p.posts}</td>
                <td><Tag tone={p.status === "live" ? "green" : "gray"}>{p.status === "live" ? "Live" : "Coming soon"}</Tag></td>
                <td className="text-right">
                  <form action={setProgrammeStatus.bind(null, p.code)}>
                    <Button name="status" value={p.status === "live" ? "coming_soon" : "live"} variant="quiet" className="min-h-9 px-3 text-sm">
                      {p.status === "live" ? "Set to coming soon" : "Open it"}
                    </Button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
