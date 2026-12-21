import Link from "next/link";
import { LogOut } from "lucide-react";
import { isFinalYear, requireUser } from "@/lib/auth";
import { isDemoDatabase } from "@/lib/db";
import { aiEnabled } from "@/lib/ai/client";
import { NavLinks, TabBar } from "@/components/Nav";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/Logo";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const initials = user.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto grid h-[4.25rem] max-w-[1440px] grid-cols-[1fr_auto] items-center gap-2 px-3 sm:gap-4 sm:px-4 md:px-6 lg:grid-cols-[1fr_auto_1fr]">
          <Link href="/" className="justify-self-start rounded-lg">
            <Logo />
          </Link>
          <NavLinks admin={user.role === "admin"} finalYear={isFinalYear(user)} />
          <div className="flex items-center gap-2 justify-self-end">
            <ThemeToggle />
            <details className="relative">
              <summary className="press grid size-10 cursor-pointer list-none place-items-center rounded-full border border-line bg-primary-soft text-sm font-semibold text-primary" aria-label="Account">
                {initials}
              </summary>
              <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-line bg-surface p-3 shadow-flat-lg">
                <p className="font-semibold">{user.name}</p>
                <p className="truncate text-sm text-muted">{user.email}</p>
                <p className="mt-1 text-sm text-muted">
                  {user.role === "admin" ? "Placement cell" : `${user.programme_code ?? ""} · Batch ${user.batch ?? ""} · ${isFinalYear(user) ? "Final year" : "Junior"}`}
                </p>
                <div className="mt-3 flex gap-2 border-t border-line-soft pt-3">
                  <Link href="/welcome" className="rounded-md px-2 py-1 text-sm font-semibold hover:bg-surface-2">Profile</Link>
                  <form action="/api/auth/logout" method="post" className="ml-auto">
                    <button className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold hover:bg-surface-2">
                      <LogOut aria-hidden className="size-4" /> Sign out
                    </button>
                  </form>
                </div>
              </div>
            </details>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-6 md:px-6">
        {children}
      </main>
      <footer className="border-t border-line bg-surface/80 px-4 pb-28 pt-4 text-sm text-muted backdrop-blur md:px-6 lg:pb-4">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3">
          <p className="max-w-3xl">Placement Gyan is a student project for RVCE. This is a simulation: the posts and drives shown are made up, and there is no affiliation with the companies named.</p>
          <p className="font-mono text-xs">
            {isDemoDatabase() ? "demo database" : "live database"} · {aiEnabled() ? "AI on" : "AI off"}
          </p>
        </div>
      </footer>
      <TabBar admin={user.role === "admin"} finalYear={isFinalYear(user)} />
    </div>
  );
}
