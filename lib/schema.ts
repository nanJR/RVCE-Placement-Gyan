// Database schema. Runs on any Postgres 15+ (Supabase, a college server) and on the
// built-in in-memory demo database. Applied by `npm run db:setup` and on first use of the demo database.

export const SCHEMA_SQL = /* sql */ `
create table if not exists programmes (
  code        text primary key,           -- e.g. IEM
  name        text not null,
  degree      text not null,              -- B.E. / M.Tech / MCA
  status      text not null default 'live' check (status in ('live', 'coming_soon')),
  sort        int  not null default 0
);

create table if not exists users (
  id             text primary key,
  email          text not null unique,
  name           text not null,
  role           text not null default 'student' check (role in ('student', 'admin')),
  programme_code text references programmes(code),
  batch          int,                    -- graduating year
  consent_at     timestamptz,
  created_at     timestamptz not null default now()
);

-- Senior experience posts ("Gyan")
create table if not exists posts (
  id             serial primary key,
  author_id      text references users(id) on delete set null,
  author_name    text not null,           -- shown name; 'Anonymous' when hidden
  anonymous      boolean not null default false,
  category       text not null check (category in ('Placement', 'Internship')),
  company        text not null,
  role           text not null,
  location       text,
  year           int  not null,
  programme_code text not null references programmes(code),
  cgpa           numeric(3, 2),           -- optional, shown only if the author agreed
  sections       jsonb not null,          -- {selection, preparation, experience, advice, tips}
  status         text not null default 'pending' check (status in ('pending', 'published', 'rejected')),
  flags          jsonb not null default '[]'::jsonb, -- confidentiality checker output
  created_at     timestamptz not null default now(),
  search         tsvector generated always as (
    to_tsvector('english',
      coalesce(company, '') || ' ' || coalesce(role, '') || ' ' || coalesce(location, '') || ' ' ||
      coalesce(sections ->> 'selection', '') || ' ' || coalesce(sections ->> 'preparation', '') || ' ' ||
      coalesce(sections ->> 'experience', '') || ' ' || coalesce(sections ->> 'advice', '') || ' ' ||
      coalesce(sections ->> 'tips', ''))
  ) stored
);
create index if not exists posts_search_idx on posts using gin (search);
create index if not exists posts_filter_idx on posts (status, programme_code, year);

-- On-campus drives, with the JD turned into rules the placement cell confirmed
create table if not exists drives (
  id                 serial primary key,
  company            text not null,
  role               text not null,
  category           text not null check (category in ('Placement', 'Internship')),
  offer_type         text not null default 'Regular' check (offer_type in ('Regular', 'Dream', 'Open Dream')),
  ctc_band           text,               -- a band, never an exact figure
  drive_date         date,
  min_cgpa           numeric(3, 2),
  max_backlogs       int not null default 0,
  allowed_programmes jsonb not null,     -- ["IEM", "ME", ...]
  must_have          jsonb not null default '[]'::jsonb,  -- ["SQL", "Excel"]
  nice_to_have       jsonb not null default '[]'::jsonb,
  summary            text,
  status             text not null default 'published' check (status in ('draft', 'published')),
  created_at         timestamptz not null default now()
);

-- What the AI extracted from a final-year's resume. The PDF itself is never stored.
create table if not exists resume_profiles (
  user_id    text primary key references users(id) on delete cascade,
  file_name  text not null,
  profile    jsonb not null,
  method     text not null,               -- 'ai' or 'rules'
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

-- Which drives a student marked as applied, and which resume version went out
create table if not exists applications (
  user_id    text not null references users(id) on delete cascade,
  drive_id   int  not null references drives(id) on delete cascade,
  file_name  text not null,
  status     text not null default 'applied',
  created_at timestamptz not null default now(),
  primary key (user_id, drive_id)
);
-- Added after v1; "if not exists" keeps this safe to re-run on older databases.
alter table users  add column if not exists password_hash text;   -- scrypt; only for password accounts
alter table posts  add column if not exists is_sample boolean not null default false;
alter table drives add column if not exists is_sample boolean not null default false;

-- The app connects as the database owner. Row level security with no policies keeps the
-- tables closed to Supabase's public data API, so nothing is reachable with the anon key.
alter table programmes enable row level security;
alter table users enable row level security;
alter table posts enable row level security;
alter table drives enable row level security;
alter table resume_profiles enable row level security;
alter table applications enable row level security;
`;
