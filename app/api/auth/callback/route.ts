import { NextResponse, type NextRequest } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { allowedDomain, startSession, upsertUser } from "@/lib/auth";

const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

// Step 2 of Google sign-in: swap the code for an ID token, verify it, and allow only college emails.
export async function GET(req: NextRequest) {
  const fail = (reason: string) => NextResponse.redirect(new URL(`/login?error=${reason}`, req.url));
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  if (!code || !state || state !== req.cookies.get("gyan_oauth_state")?.value) return fail("state");

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: new URL("/api/auth/callback", req.url).toString(),
      grant_type: "authorization_code",
    }),
  });
  if (!tokenRes.ok) return fail("google");
  const { id_token } = (await tokenRes.json()) as { id_token?: string };
  if (!id_token) return fail("google");

  try {
    const { payload } = await jwtVerify<{ email?: string; email_verified?: boolean; name?: string; sub: string }>(id_token, googleKeys, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: process.env.GOOGLE_CLIENT_ID!,
    });
    const email = payload.email?.toLowerCase() ?? "";
    if (!payload.email_verified || !email.endsWith(`@${allowedDomain()}`)) return fail("domain");
    const user = await upsertUser({ uid: `g-${payload.sub}`, email, name: payload.name || email.split("@")[0] });
    await startSession({ uid: user.id, email: user.email, name: user.name });
    const res = NextResponse.redirect(new URL(user.consent_at ? "/" : "/welcome", req.url));
    res.cookies.delete("gyan_oauth_state");
    return res;
  } catch {
    return fail("google");
  }
}
