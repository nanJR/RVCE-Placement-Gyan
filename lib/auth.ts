// Sessions are a signed cookie holding the user id. Sign-in is with a college Google account
// (restricted to the college email domain), plus optional demo accounts for evaluators.

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { one, query } from "./db";

export type User = {
  id: string;
  email: string;
  name: string;
  role: "student" | "admin";
  programme_code: string | null;
  batch: number | null;
  consent_at: string | null;
};

const COOKIE = "gyan_session";
const DEV_SECRET = "dev-only-secret-change-me-dev-only-secret";

const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || DEV_SECRET);

export const googleConfigured = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
/** Demo accounts are on when asked for, or when Google sign-in isn't set up yet. */
export const demoLoginEnabled = () => process.env.DEMO_LOGIN === "true" || !googleConfigured();
export const allowedDomain = () => (process.env.ALLOWED_EMAIL_DOMAIN || "rvce.edu.in").toLowerCase();

const adminEmails = () =>
  (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

type Claims = { uid: string; email: string; name: string };

export async function startSession(claims: Claims) {
  const token = await new SignJWT(claims).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("14d").sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 14 * 24 * 3600 });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** Create the user on first sign-in; keep admin role in sync with ADMIN_EMAILS. */
export async function upsertUser(c: Claims): Promise<User> {
  const isAdmin = adminEmails().includes(c.email.toLowerCase());
  const row = await one<User>(
    `insert into users (id, email, name, role) values ($1, $2, $3, $4)
     on conflict (email) do update set name = excluded.name,
       role = case when $4 = 'admin' then 'admin' else users.role end
     returning *`,
    [c.uid, c.email.toLowerCase(), c.name, isAdmin ? "admin" : "student"],
  );
  return row!;
}

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify<Claims>(token, secret());
    const user = await one<User>("select * from users where id = $1", [payload.uid]);
    // The demo database lives in memory per server instance, so a valid session may point at a
    // user this instance hasn't seen yet. Re-create them from the signed claims.
    return user ?? (await upsertUser(payload));
  } catch {
    return null;
  }
}

/** The batch graduating this academic year (the year turns over in July). */
export function graduatingBatch(now = new Date()) {
  return now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
}

/** Final-years (and the placement cell) get the placement tools; juniors read and ask. */
export const isFinalYear = (u: Pick<User, "role" | "batch">) => u.role === "admin" || (u.batch != null && u.batch <= graduatingBatch());

/** Where someone lands after signing in. */
export const homeFor = (u: Pick<User, "role" | "batch">) => (u.role === "admin" ? "/admin" : isFinalYear(u) ? "/placements" : "/");

/** For pages: signed in and has completed the first-visit consent step. */
export async function requireUser(opts: { admin?: boolean; finalYear?: boolean } = {}): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!user.consent_at) redirect("/welcome");
  if (opts.admin && user.role !== "admin") redirect("/");
  if (opts.finalYear && !isFinalYear(user)) redirect("/");
  return user;
}

export async function setProfile(userId: string, programme: string, batch: number) {
  await query("update users set programme_code = $2, batch = $3, consent_at = coalesce(consent_at, now()) where id = $1", [userId, programme, batch]);
}
