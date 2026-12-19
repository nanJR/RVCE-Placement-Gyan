import { redirect } from "next/navigation";
import { currentUser, demoLoginEnabled, googleConfigured, allowedDomain, homeFor } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { demoSignIn } from "./actions";

export const metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  domain: "Use your college Google account. Personal Gmail accounts can't sign in.",
  state: "The sign-in link expired. Try again.",
  google: "Google sign-in didn't complete. Try again.",
  "google-off": "Google sign-in isn't set up on this deployment yet.",
  demo: "Demo accounts aren't available.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const signedIn = await currentUser();
  if (signedIn) redirect(homeFor(signedIn));
  const { error } = await searchParams;
  const demo = demoLoginEnabled();

  return (
    <main id="main" className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <div className="w-full max-w-[420px]">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <div className="rounded-xl border-2 border-line bg-surface p-6 shadow-flat-lg">
          <h1 className="text-2xl font-bold">Sign in</h1>
          <p className="mt-1 text-muted">Open to RVCE students and the placement cell.</p>

          {error && ERRORS[error] && (
            <p role="alert" className="tone-rose mt-4 rounded-lg border-2 border-line bg-[var(--t-fill)] px-3 py-2 text-sm font-semibold text-[var(--t-on)]">{ERRORS[error]}</p>
          )}

          {googleConfigured() && (
            <a href="/api/auth/google" className="press mt-5 flex min-h-12 items-center justify-center gap-3 rounded-lg border-2 border-line bg-surface font-semibold shadow-flat">
              <svg viewBox="0 0 24 24" aria-hidden className="size-5"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>
              Continue with your @{allowedDomain()} account
            </a>
          )}

          {demo && (
            <form action={demoSignIn} className="mt-5">
              <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-muted">Demo accounts</p>
              <div className="grid gap-2">
                <button name="account" value="junior" className="press flex min-h-12 items-center justify-between rounded-lg border-2 border-line bg-[var(--indigo-fill)] px-4 text-left font-semibold text-[var(--indigo-on)] shadow-flat">
                  Junior <span className="font-mono text-xs font-medium">IEM · 2029</span>
                </button>
                <button name="account" value="final" className="press flex min-h-12 items-center justify-between rounded-lg border-2 border-line bg-[var(--plum-fill)] px-4 text-left font-semibold text-[var(--plum-on)] shadow-flat">
                  Final year <span className="font-mono text-xs font-medium">IEM · 2027</span>
                </button>
                <button name="account" value="admin" className="press flex min-h-12 items-center justify-between rounded-lg border-2 border-line bg-[var(--teal-fill)] px-4 text-left font-semibold text-[var(--teal-on)] shadow-flat">
                  Placement cell <span className="font-mono text-xs font-medium">admin</span>
                </button>
              </div>
              <p className="mt-3 text-xs text-muted">Demo accounts use sample data only. Company and student names are made up.</p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
