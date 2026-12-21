# Placement Gyan · RVCE

A placement portal with two jobs:

- **Gyan** for juniors: search senior-written placement and internship experiences by company, year, programme and topic.
- **My placements** for final-years: upload a resume and see every on-campus drive checked for eligibility first, then matched on how well the resume backs up what each company asks for, with honest tweak suggestions.

The placement cell reviews every post before it goes live, adds drives from JDs, and decides which programmes are open (all 16 B.E. programmes at launch; M.Tech and MCA switch on later from the admin page).

## Where the AI is used

| Feature | What the AI does | What plain code does |
|---|---|---|
| Resume reading | Lists skills, CGPA and projects as JSON, quoting the exact resume line behind each skill | Strips email, phone, links, USN and name **before** the text is sent; drops any skill whose quote isn't really on the resume |
| JD reading (admin) | Turns a pasted JD or PDF into eligibility rules and required/preferred skills | The placement cell checks every field before students see it |
| Fit ranking | Nothing. The score is deterministic | Eligibility gate (CGPA, programme, backlogs), then `100 × (0.5·required + 0.15·preferred + 0.2·project-backed + 0.15·profile)` with evidence weights internship 1.0, project 0.8, certificate 0.7, listed 0.5; related skills get half (see `lib/scoring.ts`) |
| Tweak coach | Two to four honest resume changes for one role, never suggesting skills the resume doesn't show | Rule-based suggestions from the match table when AI is off |
| Write a post | Sorts a senior's pasted notes into sections (the senior confirms), and flags verbatim test questions, pay figures and personal details | Regex checks for pay figures and contact details always run |
| Ask Gyan | Answers juniors' questions only from retrieved published posts, citing post IDs | Postgres full-text search picks the posts; citations are checked against what was retrieved |

Every AI feature falls back to a rule-based version, so the portal works with no API key at all.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 and use a demo account. With no environment variables set, it runs on a built-in in-memory Postgres (PGlite) seeded with sample posts and drives, and AI features use the rule-based fallbacks. Sample posts and drives use real recruiter names so the demo looks like a real season, but the seniors, their accounts and the drive details are made up, and the site footer says it is a simulation with no affiliation to the companies named. Set `DEMO_PASSWORD` to give the three demo accounts a password locally.

```bash
npm test        # scoring and privacy tests
npm run build   # production build
```

## Deploy on Vercel with Supabase

1. **Database.** Create a free project at supabase.com. Open **Connect** and copy the **Transaction pooler** connection string (port 6543). Put it in `.env.local` as `DATABASE_URL`, then create the tables and sample data:
   ```bash
   npm run db:setup                 # tables, programmes, demo accounts and sample data
   npm run db:setup -- --no-samples # tables, programmes and demo accounts only
   ```
   Free Supabase projects pause after a week with no database activity. The daily cleanup job below queries the database every day, which keeps it active. A paused project can be resumed from the Supabase dashboard.
2. **Import the repo** at vercel.com/new. The framework is detected as Next.js.
3. **Environment variables** (Project > Settings > Environment Variables). See `.env.example` for each one:
   - `DATABASE_URL` from step 1
   - `AUTH_SECRET`: output of `openssl rand -base64 32`
   - `GEMINI_API_KEY` (from Google AI Studio) to switch the AI on, and optionally `GEMINI_MODEL` (default `gemini-3.5-flash-lite`)
   - or `ANTHROPIC_API_KEY`, and optionally `AI_MODEL`. Gemini is used first if both keys are set
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `ADMIN_EMAILS` for college sign-in (below)
   - `CRON_SECRET`: any random string
4. **Deploy.** `vercel.json` schedules `/api/cron/cleanup` once a day to delete resume data past its 30-day expiry.

### College Google sign-in

In Google Cloud Console, create an OAuth client ID of type **Web application** and add the redirect URI `https://YOUR-SITE.vercel.app/api/auth/callback`. Only verified `@rvce.edu.in` accounts are let in (change with `ALLOWED_EMAIL_DOMAIN`). Until Google sign-in is configured, the login page offers email and password sign-in for the Junior, Final year and Placement cell demo accounts; set `DEMO_LOGIN=true` to keep it alongside Google sign-in for evaluators. Passwords are stored only as scrypt hashes. Set one with `npm run db:password -- <email> <password>`.

## Privacy rules built into the code

- The resume PDF is read in memory and never stored. Only the extracted skills, CGPA and project titles are saved, and they are deleted after 30 days or when the student clicks Delete.
- Contact details are removed from resume text before any AI call. The rest of the text does go to the AI provider. On the Gemini free tier, Google may use it to improve its products and human reviewers may read it, so use a free key only with sample or made-up resumes.
- Resumes are never shown to companies or other students.
- Posts go live only after the placement cell approves them. Pay figures and verbatim test questions are flagged before submission.

## Project layout

```
app/(portal)/        signed-in pages: Gyan, posts, Ask Gyan, My placements, Write, Admin
app/login, welcome   sign-in and first-visit consent
app/api/             Google OAuth, logout, daily cleanup
lib/ai/              every AI call, each with a rule-based fallback
lib/scoring.ts       eligibility gate and fit score
lib/resume-rules.ts  contact-detail stripping, evidence check, rule-based resume parser
lib/skills.ts        skill vocabulary, aliases and families
lib/schema.ts        database schema
lib/seed-data.ts     sample data (made up)
tests/               scoring and privacy tests
```

## Before using it with real students

- Get placement-cell approval for showing drive details to logged-in students.
- Tune the band cut-offs in `lib/scoring.ts` (`STRONG_AT`, `GOOD_AT`) against seniors' real shortlist outcomes.
- Use a paid API plan whose terms exclude training on inputs, and keep `DEMO_LOGIN` off in production.
