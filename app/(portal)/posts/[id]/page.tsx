import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Briefcase, CalendarDays, GraduationCap, MapPin } from "lucide-react";
import { getPost, postsForCompany } from "@/lib/posts";
import { isFinalYear, requireUser } from "@/lib/auth";
import { SECTION_KEYS, SECTION_LABELS } from "@/lib/ai/post";
import { Card, Tag, categoryTone } from "@/components/ui";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const post = await getPost(Number((await params).id));
  return { title: post ? `${post.company} ${post.category.toLowerCase()} · ${post.year}` : "Post" };
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const [user, post] = await Promise.all([requireUser(), Number.isInteger(id) ? getPost(id) : null]);
  if (!post) notFound();
  if (post.status !== "published" && user.role !== "admin") notFound();
  const others = (await postsForCompany(post.company)).filter((p) => p.id !== post.id);

  const facts = [
    { icon: Briefcase, label: "Role", value: post.role },
    { icon: MapPin, label: "Location", value: post.location || "Not stated" },
    { icon: CalendarDays, label: "Year", value: String(post.year) },
    { icon: GraduationCap, label: "Programme", value: `${post.degree} ${post.programme_name}` },
  ];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
      <article>
        <Link href="/" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
          <ArrowLeft aria-hidden className="size-4" /> All posts
        </Link>
        {post.status !== "published" && (
          <p className="tone-amber mb-4 rounded-lg border border-line bg-[var(--t-fill)] px-4 py-2 text-sm font-semibold text-[var(--t-on)]">
            This post is {post.status === "pending" ? "waiting for review" : "rejected"} and is visible only to the placement cell.
          </p>
        )}
        {post.is_sample && (
          <p className="mb-4 rounded-lg border border-dashed border-line-strong bg-surface px-4 py-2 text-sm text-muted">
            <span className="font-semibold text-ink">Sample post.</span> {post.company} is a real recruiter, but this senior and their account are made up for the demo.
          </p>
        )}
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Tag tone={categoryTone(post.category)}>{post.category}</Tag>
          <span className="font-mono text-xs text-muted">by {post.author_name}{post.cgpa ? ` · CGPA ${Number(post.cgpa).toFixed(2)}` : ""}</span>
        </div>
        <h1 className="text-[2rem] font-bold leading-tight md:text-[2.4rem]">{post.company}</h1>

        <dl className="mt-5 grid gap-px overflow-hidden rounded-xl border border-line bg-line-soft shadow-flat sm:grid-cols-2">
          {facts.map((f) => (
            <div key={f.label} className="flex items-start gap-3 bg-surface p-3.5">
              <f.icon aria-hidden className="mt-0.5 size-[18px] shrink-0 text-muted" />
              <div>
                <dt className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-muted">{f.label}</dt>
                <dd className="font-semibold">{f.value}</dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-5 space-y-7 rounded-2xl border border-line bg-surface p-6 shadow-flat md:p-8">
          {SECTION_KEYS.filter((k) => post.sections[k]?.trim()).map((k) => (
            <section key={k} aria-labelledby={`s-${k}`}>
              <h2 id={`s-${k}`} className="mb-2 flex items-center gap-3 text-lg font-bold">
                <span className="h-5 w-1 rounded-full bg-primary" aria-hidden />
                {k === "tips" && post.category === "Internship" ? "General tips for the internship season" : SECTION_LABELS[k]}
              </h2>
              <div className="prose-post max-w-[68ch] text-[1.02rem] leading-relaxed">
                {post.sections[k].split(/\n{2,}/).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>

      <aside className="space-y-4 lg:pt-10">
        {isFinalYear(user) && (
        <Card className="p-4">
          <h2 className="mb-1 font-display font-bold">Applying to {post.company}?</h2>
          <p className="mb-3 text-sm text-muted">Upload your resume once and see how you fit this company&apos;s current drive.</p>
          <Link href="/placements" className="text-sm font-semibold underline decoration-2 underline-offset-4">Check my fit</Link>
        </Card>
        )}
        {others.length > 0 && (
          <Card className="p-4">
            <h2 className="mb-2 font-display font-bold">More from {post.company}</h2>
            <ul className="divide-y divide-line-soft">
              {others.map((o) => (
                <li key={o.id}>
                  <Link prefetch={false} href={`/posts/${o.id}`} className="block py-2 hover:underline">
                    <span className="text-sm font-semibold">{o.role}</span>
                    <span className="block font-mono text-xs text-muted">{o.year} · {o.category} · {o.programme_code}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </aside>
    </div>
  );
}
