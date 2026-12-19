import { one, query } from "./db";
import type { Drive, ResumeProfile } from "./scoring.ts";

export const RESUME_DAYS = 30;

export type StoredProfile = { file_name: string; profile: ResumeProfile; method: "ai" | "rules"; created_at: string; expires_at: string };

type DriveRow = Omit<Drive, "min_cgpa" | "drive_date"> & { min_cgpa: string | number | null; drive_date: string | Date | null };

/** Postgres returns numeric as text and dates as Date objects; normalise for the scorer and the UI. */
const toDrive = (r: DriveRow): Drive => ({
  ...r,
  min_cgpa: r.min_cgpa == null ? null : Number(r.min_cgpa),
  drive_date: r.drive_date == null ? null : r.drive_date instanceof Date ? r.drive_date.toISOString().slice(0, 10) : String(r.drive_date).slice(0, 10),
});

/** The grey line under a drive: date and pay band, or a sample label for demo drives. */
export const driveMeta = (d: Drive, fmt: (s: string | null) => string) =>
  [fmt(d.drive_date), d.ctc_band ?? (d.is_sample ? "Sample drive" : null)].filter(Boolean).join(" · ");

export async function publishedDrives(): Promise<Drive[]> {
  return (await query<DriveRow>("select * from drives where status = 'published' order by drive_date nulls last, company")).map(toDrive);
}

export async function allDrives(): Promise<(Drive & { status: string })[]> {
  return (await query<DriveRow & { status: string }>("select * from drives order by created_at desc")).map((r) => ({ ...toDrive(r), status: r.status }));
}

export async function getDrive(id: number): Promise<Drive | null> {
  const r = await one<DriveRow>("select * from drives where id = $1 and status = 'published'", [id]);
  return r ? toDrive(r) : null;
}

export const getProfile = (userId: string) =>
  one<StoredProfile>("select file_name, profile, method, created_at, expires_at from resume_profiles where user_id = $1 and expires_at > now()", [userId]);

export async function saveProfile(userId: string, fileName: string, profile: ResumeProfile, method: "ai" | "rules") {
  await query(
    `insert into resume_profiles (user_id, file_name, profile, method, expires_at)
     values ($1, $2, $3::jsonb, $4, now() + interval '${RESUME_DAYS} days')
     on conflict (user_id) do update set file_name = excluded.file_name, profile = excluded.profile,
       method = excluded.method, created_at = now(), expires_at = excluded.expires_at`,
    [userId, fileName, JSON.stringify(profile), method],
  );
}

export const deleteProfile = (userId: string) => query("delete from resume_profiles where user_id = $1", [userId]);

export async function applications(userId: string) {
  return query<{ drive_id: number; file_name: string; created_at: string }>("select drive_id, file_name, created_at from applications where user_id = $1", [userId]);
}

export const fmtDate = (d: string | Date | null, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  d ? new Date(d).toLocaleDateString("en-IN", { ...opts, timeZone: "Asia/Kolkata" }) : "Date TBA";
