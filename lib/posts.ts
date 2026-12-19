import { query, one } from "./db";
import type { Sections } from "./post-sections.ts";
import type { Flag } from "./post-sections.ts";

export type Post = {
  id: number;
  author_name: string;
  anonymous: boolean;
  category: "Placement" | "Internship";
  company: string;
  role: string;
  location: string | null;
  year: number;
  programme_code: string;
  programme_name: string;
  degree: string;
  cgpa: string | null;
  sections: Sections;
  status: "pending" | "published" | "rejected";
  flags: Flag[];
  is_sample: boolean;
  created_at: string;
};

export type PostFilters = { q?: string; category?: string; company?: string; year?: string; programme?: string; name?: string; page?: number };

export const PAGE_SIZE = 12;

const SELECT = `select p.*, pr.name as programme_name, pr.degree from posts p join programmes pr on pr.code = p.programme_code`;

/** Published posts from live programmes only, filtered. Full-text search on content. */
export async function searchPosts(f: PostFilters) {
  const where = ["p.status = 'published'", "pr.status = 'live'"];
  const params: unknown[] = [];
  const add = (sql: string, v: unknown) => {
    params.push(v);
    where.push(sql.replace("?", `$${params.length}`));
  };
  if (f.q?.trim()) add("p.search @@ websearch_to_tsquery('english', ?)", f.q.trim());
  if (f.category) add("p.category = ?", f.category);
  if (f.company?.trim()) add("p.company ilike ?", `%${f.company.trim()}%`);
  if (f.year && /^\d{4}$/.test(f.year)) add("p.year = ?", Number(f.year));
  if (f.programme) add("p.programme_code = ?", f.programme);
  if (f.name?.trim()) add("(not p.anonymous and p.author_name ilike ?)", `%${f.name.trim()}%`);

  const whereSql = where.join(" and ");
  const page = Math.max(1, f.page ?? 1);
  const [{ n }] = await query<{ n: number }>(`select count(*)::int as n from posts p join programmes pr on pr.code = p.programme_code where ${whereSql}`, params);
  const rows = await query<Post>(`${SELECT} where ${whereSql} order by p.year desc, p.created_at desc limit ${PAGE_SIZE} offset ${(page - 1) * PAGE_SIZE}`, params);
  return { rows, total: n, page, pages: Math.max(1, Math.ceil(n / PAGE_SIZE)) };
}

export const getPost = (id: number) => one<Post>(`${SELECT} where p.id = $1`, [id]);

/** Headline numbers for the top of Gyan: published posts, companies covered, newest year. */
export async function gyanStats() {
  const row = await one<{ posts: number; companies: number; latest: number | null; internships: number }>(
    `select count(*)::int as posts, count(distinct lower(company))::int as companies, max(year)::int as latest,
            count(*) filter (where category = 'Internship')::int as internships
       from posts where status = 'published'`,
  );
  return row ?? { posts: 0, companies: 0, latest: null, internships: 0 };
}

export async function postYears() {
  return (await query<{ year: number }>("select distinct year from posts where status = 'published' order by year desc")).map((r) => r.year);
}

export async function postsForCompany(company: string, limit = 6) {
  return query<Post>(`${SELECT} where p.status = 'published' and lower(p.company) = lower($1) order by p.year desc limit ${limit}`, [company]);
}

/** Retrieval for Ask Gyan: full-text match first, then loosen to any-word match if nothing fits. */
export async function retrievePosts(question: string, limit = 6) {
  const strict = await query<Post>(
    `${SELECT}, websearch_to_tsquery('english', $1) q where p.status = 'published' and pr.status = 'live' and p.search @@ q order by ts_rank(p.search, q) desc limit ${limit}`,
    [question],
  );
  if (strict.length >= 2) return strict;
  const words = question.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];
  if (!words.length) return strict;
  const anyWord = words.join(" or ");
  const loose = await query<Post>(
    `${SELECT}, websearch_to_tsquery('english', $1) q where p.status = 'published' and pr.status = 'live' and p.search @@ q order by ts_rank(p.search, q) desc limit ${limit}`,
    [anyWord],
  );
  const seen = new Set(strict.map((p) => p.id));
  return [...strict, ...loose.filter((p) => !seen.has(p.id))].slice(0, limit);
}
