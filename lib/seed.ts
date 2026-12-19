import { PROGRAMMES } from "./programmes.ts";
import { hashPassword } from "./password.ts";
import { SEED_DRIVES, SEED_POSTS, SEED_USERS } from "./seed-data.ts";

type Runner = (text: string, params: unknown[]) => Promise<unknown[]>;

/** Inserts programmes (always) and sample users, posts and drives (only into an empty database). */
export async function seedDatabase(run: Runner, { samples = true } = {}) {
  for (const p of PROGRAMMES) {
    await run(
      `insert into programmes (code, name, degree, status, sort) values ($1, $2, $3, $4, $5)
       on conflict (code) do update set name = excluded.name, degree = excluded.degree, sort = excluded.sort`,
      [p.code, p.name, p.degree, p.status, p.sort],
    );
  }
  for (const u of SEED_USERS) {
    await run(
      `insert into users (id, email, name, role, programme_code, batch, consent_at) values ($1, $2, $3, $4, $5, $6, now())
       on conflict (id) do nothing`,
      [u.id, u.email, u.name, u.role, u.programme_code, u.batch],
    );
  }
  // Demo passwords are never in the code. Set DEMO_PASSWORD locally to give all three demo accounts
  // one password; on a real deployment set each with `npm run db:password -- <email> <password>`.
  if (process.env.DEMO_PASSWORD) {
    for (const u of SEED_USERS) {
      await run("update users set password_hash = $2 where id = $1 and password_hash is null", [u.id, await hashPassword(process.env.DEMO_PASSWORD)]);
    }
  }
  if (!samples) return;
  const existing = (await run("select count(*)::int as n from posts", [])) as { n: number }[];
  if (existing[0].n > 0) return;

  let day = 0;
  for (const p of SEED_POSTS) {
    day += 3;
    await run(
      `insert into posts (author_name, anonymous, category, company, role, location, year, programme_code, cgpa, sections, status, flags, created_at, is_sample)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12::jsonb, now() - ($13 || ' days')::interval, true)`,
      [p.author, p.anonymous ?? false, p.category, p.company, p.role, p.location, p.year, p.programme, p.cgpa ?? null, JSON.stringify(p.s), p.status ?? "published", JSON.stringify(p.flags ?? []), String(day)],
    );
  }
  for (const d of SEED_DRIVES) {
    await run(
      `insert into drives (company, role, category, offer_type, ctc_band, drive_date, min_cgpa, max_backlogs, allowed_programmes, must_have, nice_to_have, summary, is_sample)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11::jsonb, $12, true)`,
      [d.company, d.role, d.category, d.offer_type, d.ctc_band, d.drive_date, d.min_cgpa, d.max_backlogs, JSON.stringify(d.allowed), JSON.stringify(d.must), JSON.stringify(d.nice), d.summary],
    );
  }
}
