import { NextResponse, type NextRequest } from "next/server";
import { allowedDomain, googleConfigured } from "@/lib/auth";

// Step 1 of Google sign-in: send the browser to Google with a random state value.
export async function GET(req: NextRequest) {
  if (!googleConfigured()) return NextResponse.redirect(new URL("/login?error=google-off", req.url));
  const state = crypto.randomUUID();
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: new URL("/api/auth/callback", req.url).toString(),
    response_type: "code",
    scope: "openid email profile",
    state,
    hd: allowedDomain(), // asks Google to show only college accounts; checked again on return
    prompt: "select_account",
  });
  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  res.cookies.set("gyan_oauth_state", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 600 });
  return res;
}
