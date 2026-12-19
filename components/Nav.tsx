"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, MessageSquareText, Target, PenLine, ShieldCheck } from "lucide-react";
import { cx } from "./ui";

const LINKS = [
  { href: "/", label: "Gyan", icon: BookOpenText, match: (p: string) => p === "/" || p.startsWith("/posts") },
  { href: "/ask", label: "Ask Gyan", icon: MessageSquareText, match: (p: string) => p.startsWith("/ask") },
  { href: "/placements", final: true, label: "My placements", short: "Placements", icon: Target, match: (p: string) => p.startsWith("/placements") },
  { href: "/write", final: true, label: "Write a post", short: "Write", icon: PenLine, match: (p: string) => p.startsWith("/write") },
];
const ADMIN = { href: "/admin", label: "Placement cell", short: "Admin", icon: ShieldCheck, match: (p: string) => p.startsWith("/admin") };

type NavProps = { admin: boolean; finalYear: boolean };

/** Juniors see Gyan and Ask Gyan; final-years also get My placements and Write a post. */
const linksFor = ({ admin, finalYear }: NavProps) => {
  const base = LINKS.filter((l) => finalYear || !("final" in l));
  return admin ? [...base, ADMIN] : base;
};

export function NavLinks(props: NavProps) {
  const path = usePathname();
  const links = linksFor(props);
  return (
    <>
      {/* Desktop: pills in the header */}
      <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
        {links.map((l) => {
          const active = l.match(path);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "rounded-lg border-2 px-3 py-1.5 text-[0.93rem] font-semibold transition-colors",
                active ? "border-line bg-ink text-bg" : "border-transparent text-ink hover:border-line-soft",
              )}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>

    </>
  );
}

/** Rendered outside the header: the header's backdrop blur would otherwise pin this bar to the header. */
export function TabBar(props: NavProps) {
  const path = usePathname();
  const links = linksFor(props);
  return (
    /* Phones and tablets: a bottom tab bar, within thumb reach */
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto flex max-w-xl">
          {links.map((l) => {
            const active = l.match(path);
            const Icon = l.icon;
            return (
              <li key={l.href} className="flex-1">
                <Link href={l.href} aria-current={active ? "page" : undefined} className={cx("flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-semibold", active ? "text-ink" : "text-muted")}>
                  <span className={cx("grid h-7 w-12 place-items-center rounded-md border-2", active ? "border-line bg-[var(--mark)]" : "border-transparent")}>
                    <Icon aria-hidden className="size-[18px]" />
                  </span>
                  {l.short ?? l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
  );
}
