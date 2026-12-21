import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser, demoLoginEnabled, googleConfigured, allowedDomain, homeFor } from "@/lib/auth";
import { LogoMark } from "@/components/Logo";
import { ArrowLeft, BookOpenText, ChevronRight, LogIn, ShieldCheck, Target } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { passwordSignIn } from "./actions";

export const metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  domain: "Use your college Google account. Personal Gmail accounts can't sign in.",
  state: "The sign-in link expired. Try again.",
  google: "Google sign-in didn't complete. Try again.",
  "google-off": "Google sign-in isn't set up on this deployment yet.",
  creds: "That email and password don't match. Check them and try again.",
  missing: "Enter your email and password.",
};

const ACCOUNTS = [
  { value: "junior", icon: BookOpenText, tone: "indigo", title: "Junior", sub: "Read senior posts and ask questions" },
  { value: "final", icon: Target, tone: "plum", title: "Final year", sub: "See which companies fit your resume" },
  { value: "admin", icon: ShieldCheck, tone: "teal", title: "Placement cell", sub: "Review posts and add drives" },
] as const;

const GOOGLE_ICON = (
  <svg viewBox="0 0 24 24" aria-hidden className="size-5"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>
);

const fieldClass = "w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/25";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; as?: string }> }) {
  const signedIn = await currentUser();
  if (signedIn) redirect(homeFor(signedIn));
  const { error, as } = await searchParams;
  const passwords = demoLoginEnabled();
  const account = passwords ? ACCOUNTS.find((a) => a.value === as) : undefined;

  return (
    <>
      {account && (
        <Link href="/login" className="press absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-semibold">
          <ArrowLeft aria-hidden className="size-4" /> Back
        </Link>
      )}
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <main id="main" className="flex min-h-dvh flex-col items-center justify-center px-4 py-16">
        <div className="flex w-full max-w-sm flex-col gap-6 rounded-2xl border border-line bg-surface p-8 shadow-flat-lg">
          <div className="flex flex-col items-center gap-2 text-center">
            <LogoMark className="size-20" />
            <h1 className="mt-1 text-2xl font-bold tracking-tight">Sign in to Placement Gyan</h1>
            {account ? (
              <p className={`tone-${account.tone} inline-flex items-center gap-1.5 rounded-full bg-[var(--t-fill)] px-3 py-1 text-sm font-semibold text-[var(--t-on)]`}>
                <account.icon aria-hidden className="size-4" /> {account.title}
              </p>
            ) : (
              <p className="text-sm text-muted">RV College of Engineering</p>
            )}
          </div>

          {error && ERRORS[error] && (
            <p role="alert" className="tone-rose rounded-xl bg-[var(--t-fill)] px-3 py-2 text-sm font-semibold text-[var(--t-on)]">{ERRORS[error]}</p>
          )}

          {account ? (
            <form action={passwordSignIn} className="flex flex-col gap-4">
              <input type="hidden" name="as" value={account.value} />
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Email</span>
                <input name="email" type="email" required autoComplete="username" placeholder={`you@${allowedDomain()}`} className={fieldClass} />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Password</span>
                <input name="password" type="password" required autoComplete="current-password" placeholder="••••••••" className={fieldClass} />
              </label>
              <button className="press mt-1 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-on-primary">
                <LogIn aria-hidden className="size-4" /> Sign in
              </button>
              <p className="text-center text-xs text-muted">{account.sub}</p>
            </form>
          ) : (
            <>
              {googleConfigured() && (
                <a href="/api/auth/google" className="press flex min-h-12 items-center justify-center gap-3 rounded-xl border border-line-strong bg-surface font-semibold">
                  {GOOGLE_ICON}
                  Continue with your @{allowedDomain()} account
                </a>
              )}
              {passwords && (
                <nav aria-label="Sign in as" className="flex flex-col gap-2">
                  <p className="mb-1 text-xs font-medium text-muted">{googleConfigured() ? "Or sign in with a password as" : "Sign in as"}</p>
                  {ACCOUNTS.map(({ value, icon: Icon, tone, title, sub }) => (
                    <Link
                      key={value}
                      href={`/login?as=${value}`}
                      prefetch={false}
                      className={`press tone-${tone} group flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-3 text-left hover:bg-[var(--t-fill)]`}
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--t-fill)] text-[var(--t-on)]">
                        <Icon aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{title}</span>
                        <span className="block text-xs text-muted">{sub}</span>
                      </span>
                      <ChevronRight aria-hidden className="size-4 text-muted transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  ))}
                  <p className="mt-2 text-center text-xs text-muted">This is a simulation. There is no affiliation with the companies named.</p>
                </nav>
              )}
            </>
          )}
        </div>
        <p className="mt-6 text-center text-xs text-muted">A student project for RVCE · posts are checked by the placement cell</p>
      </main>
    </>
  );
}
