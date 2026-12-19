import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { retrievePosts } from "@/lib/posts";
import { answerFromPosts } from "@/lib/ai/ask";
import { aiEnabled } from "@/lib/ai/client";
import { SECTION_KEYS, SECTION_LABELS, type SectionKey, type Sections } from "@/lib/post-sections";
import { AiNote, Button, Card, Empty, Input, PageTitle, Tag, categoryTone } from "@/components/ui";

export const metadata = { title: "Ask Gyan" };
export const maxDuration = 60;

const EXAMPLES = [
  "What does the Kestrel Systems online test cover?",
  "How should I prepare for consulting case interviews?",
  "Do IEM students get data analyst roles?",
  "What do plant roles ask in the technical interview?",
];

export default async function AskPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q?.trim().slice(0, 300) ?? "";
  return (
    <>
      <PageTitle
        eyebrow="Answers from senior posts"
        title="Ask"
        mark="Gyan"
        lead="Ask anything about companies, rounds or preparation. Answers come only from published senior posts, and every paragraph links to the posts it used."
      />
      <Card className="mb-6 p-4 md:p-5">
        <form className="flex flex-col gap-2 sm:flex-row" role="search">
          <Input name="q" defaultValue={q} placeholder="eg. What do Harbor Labs interviews focus on?" aria-label="Your question" maxLength={300} />
          <Button type="submit" className="shrink-0">Ask</Button>
        </form>
        {!q && (
          <div className="mt-4 flex flex-wrap gap-2">
            {EXAMPLES.map((e) => (
              <Link prefetch={false} key={e} href={`/ask?q=${encodeURIComponent(e)}`} className="rounded-lg border-2 border-line-soft px-3 py-1.5 text-sm hover:border-line">
                {e}
              </Link>
            ))}
          </div>
        )}
      </Card>
      {q && (
        <Suspense key={q} fallback={<Card className="p-5"><p className="animate-pulse font-mono text-sm text-muted">Reading senior posts…</p></Card>}>
          <AnswerBlock q={q} />
        </Suspense>
      )}
    </>
  );
}

async function AnswerBlock({ q }: { q: string }) {
  const posts = await retrievePosts(q);
  if (!posts.length) return <Empty title="No senior posts mention this yet">Try different words, or browse <Link href="/" className="underline">all posts</Link>.</Empty>;

  const answer = aiEnabled() ? await answerFromPosts(q, posts) : null;
  const num = new Map(posts.map((p, i) => [p.id, i + 1]));
  const usedIds = new Set(answer?.paragraphs.flatMap((p) => p.post_ids) ?? posts.map((p) => p.id));
  const sources = posts.filter((p) => usedIds.has(p.id));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card className="p-5 md:p-6">
        {answer ? (
          <>
            {!answer.covered && <p className="tone-amber mb-4 rounded-lg border-2 border-line bg-[var(--t-fill)] px-3 py-2 text-sm font-semibold text-[var(--t-on)]">The posts only partly answer this.</p>}
            <div className="space-y-3 text-[1.02rem] leading-relaxed">
              {answer.paragraphs.map((p, i) => (
                <p key={i}>
                  {p.text}{" "}
                  {p.post_ids.map((id) => (
                    <Link prefetch={false} key={id} href={`/posts/${id}`} className="mx-0.5 inline-grid h-5 min-w-5 place-items-center rounded border-[1.5px] border-line bg-[var(--mark)] px-1 align-[2px] font-mono text-[0.7rem] font-bold text-ink" aria-label={`Source ${num.get(id)}`}>
                      {num.get(id)}
                    </Link>
                  ))}
                </p>
              ))}
            </div>
            <div className="mt-5"><AiNote method="ai"> · check the linked posts before relying on it</AiNote></div>
          </>
        ) : (
          <>
            <p className="mb-4">{aiEnabled() ? "The AI couldn't answer right now." : "AI answers are switched off on this site."} These are the closest passages from senior posts:</p>
            <ol className="space-y-4">
              {posts.map((p) => {
                const passage = bestPassage(p.sections, q);
                return (
                  <li key={p.id} className="flex gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded border-[1.5px] border-line bg-[var(--mark)] font-mono text-xs font-bold text-ink">{num.get(p.id)}</span>
                    <div>
                      <p className="text-sm font-semibold">{p.company} · {SECTION_LABELS[passage.key]}</p>
                      <p className="text-muted">{passage.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="mt-5"><AiNote method="rules" /></div>
          </>
        )}
      </Card>
      <aside>
        <h2 className="mb-2 font-display font-bold">Sources</h2>
        <ol className="space-y-2">
          {sources.map((p) => (
            <li key={p.id}>
              <Link prefetch={false} href={`/posts/${p.id}`} className="press flex gap-3 rounded-xl border-2 border-line bg-surface p-3 shadow-flat">
                <span className="grid size-6 shrink-0 place-items-center rounded border-[1.5px] border-line bg-[var(--mark)] font-mono text-xs font-bold">{num.get(p.id)}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold">{p.company}</span>
                    <ArrowUpRight aria-hidden className="size-4 shrink-0 text-muted" />
                  </span>
                  <span className="block truncate text-sm text-muted">{p.role}</span>
                  <span className="mt-1 flex items-center gap-2">
                    <Tag tone={categoryTone(p.category)}>{p.category}</Tag>
                    <span className="font-mono text-xs text-muted">{p.year} · {p.programme_code}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}

/** Without the AI: the section that shares the most words with the question, trimmed. */
function bestPassage(sections: Sections, q: string): { key: SectionKey; text: string } {
  const words = new Set(q.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []);
  const score = (t: string) => (t.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []).filter((w) => words.has(w)).length;
  const key = [...SECTION_KEYS].filter((k) => sections[k]).sort((a, b) => score(sections[b]) - score(sections[a]))[0] ?? "selection";
  const text = sections[key] ?? "";
  return { key, text: text.length > 280 ? `${text.slice(0, 277).trimEnd()}…` : text };
}
