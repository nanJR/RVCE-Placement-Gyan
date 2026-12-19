import Link from "next/link";
import { BookOpenText, Briefcase, Building2, CalendarDays, Search } from "lucide-react";
import { gyanStats, searchPosts, postYears, type PostFilters } from "@/lib/posts";
import { PROGRAMMES } from "@/lib/programmes";
import { currentUser, isFinalYear } from "@/lib/auth";
import { Button, ButtonLink, Card, Empty, Input, PageTitle, Select, StatTile, Tag, categoryTone, cx } from "@/components/ui";

export const metadata = { title: "Gyan" };

type SP = Promise<Record<string, string | undefined>>;

export default async function GyanPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const degree = sp.degree || "B.E.";
  const filters: PostFilters = { q: sp.q, category: sp.category, company: sp.company, year: sp.year, programme: sp.programme, name: sp.name, page: Number(sp.page) || 1 };
  const comingSoon = degree !== "B.E.";
  const [result, years, user, stats] = await Promise.all([comingSoon ? null : searchPosts(filters), postYears(), currentUser(), gyanStats()]);
  const live = PROGRAMMES.filter((p) => p.degree === "B.E.");

  const pageHref = (n: number) => {
    const q = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
    q.set("page", String(n));
    return `/?${q}`;
  };

  return (
    <>
      <PageTitle
        eyebrow="Senior experiences · B.E."
        title="Placement"
        mark="Gyan"
        lead="How seniors got through each company's process: rounds, preparation and advice, in their own words."
        action={user && isFinalYear(user) ? <ButtonLink href="/write" variant="secondary">Write a post</ButtonLink> : undefined}
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={BookOpenText} tone="indigo" value={stats.posts} label="Senior posts" />
        <StatTile icon={Building2} tone="teal" value={stats.companies} label="Companies" />
        <StatTile icon={Briefcase} tone="plum" value={stats.internships} label="Internships" />
        <StatTile icon={CalendarDays} tone="amber" value={stats.latest ?? "None"} label="Newest batch" />
      </div>

      <Card className="mb-6 p-4 md:p-5">
        <form className="grid gap-3 md:grid-cols-2" role="search" aria-label="Filter posts">
          <div className="relative md:col-span-2">
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <Input name="q" defaultValue={sp.q} placeholder="Search content: rounds, topics, tools…" className="pl-10" aria-label="Search content" />
          </div>
          <Input name="company" defaultValue={sp.company} placeholder="Company name" aria-label="Company name" />
          <Input name="name" defaultValue={sp.name} placeholder="Student name" aria-label="Student name" />
          <Select name="programme" defaultValue={sp.programme ?? ""} aria-label="Programme">
            <option value="">All programmes</option>
            {live.map((p) => (
              <option key={p.code} value={p.code}>{p.name}</option>
            ))}
          </Select>
          <div className="grid gap-3 sm:grid-cols-3">
            <Select name="category" defaultValue={sp.category ?? ""} aria-label="Category">
              <option value="">All types</option>
              <option>Placement</option>
              <option>Internship</option>
            </Select>
            <Select name="year" defaultValue={sp.year ?? ""} aria-label="Year">
              <option value="">Any year</option>
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </Select>
            <Select name="degree" defaultValue={degree} aria-label="Degree">
              <option value="B.E.">B.E.</option>
              <option value="M.Tech">M.Tech (soon)</option>
              <option value="MCA">MCA (soon)</option>
            </Select>
          </div>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit">Search</Button>
            <ButtonLink href="/" variant="quiet">Reset filters</ButtonLink>
          </div>
        </form>
      </Card>

      {comingSoon ? (
        <Empty title={`${degree} posts aren't open yet`}>
          The portal launches with B.E. programmes. {degree} will open once the placement cell has enough senior posts to make it useful.
        </Empty>
      ) : !result || result.rows.length === 0 ? (
        <Empty title="No posts match these filters">Try fewer filters, or search for a topic like &ldquo;SQL&rdquo; or &ldquo;case interview&rdquo;.</Empty>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-sm text-muted">
              {result.total} {result.total === 1 ? "post" : "posts"}
            </p>
            <Pager page={result.page} pages={result.pages} href={pageHref} />
          </div>

          {/* Table on wide screens */}
          <Card className="hidden overflow-hidden md:block">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Type</th>
                  <th scope="col">Company</th>
                  <th scope="col">Year</th>
                  <th scope="col">Programme</th>
                  <th scope="col"><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((p) => (
                  <tr key={p.id}>
                    <td className={cx(p.anonymous && "italic text-muted")}>{p.author_name}</td>
                    <td><Tag tone={categoryTone(p.category)}>{p.category}</Tag></td>
                    <td>
                      <span className="font-semibold">{p.company}</span>
                      <span className="block text-sm text-muted">{p.role}</span>
                    </td>
                    <td className="font-mono font-medium">{p.year}</td>
                    <td className="text-sm">{p.programme_name}</td>
                    <td className="text-right">
                      <Link prefetch={false} href={`/posts/${p.id}`} className="press inline-flex min-h-9 items-center rounded-lg border border-line bg-surface px-3 text-sm font-semibold shadow-flat">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Stacked rows on phones */}
          <ul className="space-y-3 md:hidden">
            {result.rows.map((p) => (
              <li key={p.id}>
                <Link prefetch={false} href={`/posts/${p.id}`} className="press block rounded-xl border border-line bg-surface p-4 shadow-flat">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <Tag tone={categoryTone(p.category)}>{p.category}</Tag>
                    <span className="font-mono text-sm font-medium">{p.year}</span>
                  </div>
                  <p className="font-semibold">{p.company}</p>
                  <p className="text-sm text-muted">{p.role}</p>
                  <p className="mt-2 text-sm">{p.author_name} · {p.programme_code}</p>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-end">
            <Pager page={result.page} pages={result.pages} href={pageHref} />
          </div>
        </>
      )}
    </>
  );
}

function Pager({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav aria-label="Pages" className="flex items-center gap-1.5">
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && nums[i - 1] !== n - 1 && <span className="text-muted">…</span>}
          <Link prefetch={false}
            href={href(n)}
            aria-current={n === page ? "page" : undefined}
            className={cx("grid size-9 place-items-center rounded-lg border font-mono text-sm font-semibold", n === page ? "border-primary bg-primary text-on-primary" : "border-line bg-surface hover:border-line-strong")}
          >
            {n}
          </Link>
        </span>
      ))}
      {page < pages && (
        <Link prefetch={false} href={href(page + 1)} className="ml-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold hover:border-line-strong">
          Next
        </Link>
      )}
    </nav>
  );
}
