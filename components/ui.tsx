import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type Tone = "indigo" | "plum" | "teal" | "green" | "amber" | "rose" | "gray";
export const categoryTone = (c: string): Tone => (c === "Internship" ? "plum" : "indigo");

/** The one card: page surface, ink outline, flat shadow. `tone` adds a coloured top rule. */
export function Card({ tone, className, children, as: Tag = "div", ...rest }: { tone?: Tone; className?: string; children: ReactNode; as?: "div" | "section" | "article" | "li" } & Omit<ComponentProps<"div">, "className" | "children">) {
  return (
    <Tag
      {...(rest as object)}
      className={cx("relative rounded-xl border-2 border-line bg-surface shadow-flat", tone && `tone-${tone} border-t-[6px] border-t-[var(--t-solid)]`, className)}
    >
      {children}
    </Tag>
  );
}

export function Tag({ tone = "gray", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx(`tone-${tone} inline-flex items-center gap-1 whitespace-nowrap rounded-md border-[1.5px] border-line bg-[var(--t-fill)] px-2 py-0.5 text-xs font-semibold text-[var(--t-on)]`, className)}>
      {children}
    </span>
  );
}

type BtnVariant = "primary" | "secondary" | "quiet" | "danger";
const btnBase = "press inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border-2 px-4 text-[0.95rem] font-semibold shadow-flat disabled:pointer-events-none disabled:opacity-55";
const btnVariants: Record<BtnVariant, string> = {
  primary: "border-line bg-primary text-on-primary",
  secondary: "border-line bg-surface text-ink",
  quiet: "border-line-soft bg-transparent text-ink shadow-none",
  danger: "tone-rose border-line bg-[var(--t-fill)] text-[var(--t-on)]",
};

export function Button({ variant = "primary", className, ...rest }: { variant?: BtnVariant } & ComponentProps<"button">) {
  return <button {...rest} className={cx(btnBase, btnVariants[variant], className)} />;
}

export function ButtonLink({ variant = "primary", className, href, children, ...rest }: { variant?: BtnVariant; href: string; children: ReactNode } & Omit<ComponentProps<"a">, "href">) {
  return (
    <Link href={href} {...rest} className={cx(btnBase, btnVariants[variant], className)}>
      {children}
    </Link>
  );
}

/** Page heading. Put the highlighted word in `mark`, e.g. title="Senior" mark="Gyan". */
export function PageTitle({ eyebrow, title, mark, after, lead, action }: { eyebrow?: string; title?: string; mark: string; after?: string; lead?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        {eyebrow && <p className="mb-1.5 font-mono text-xs font-medium uppercase tracking-[0.12em] text-muted">{eyebrow}</p>}
        <h1 className="text-[2rem] font-bold leading-tight md:text-[2.5rem]">
          {title && <>{title} </>}
          <span className="hl">{mark}</span>
          {after && <> {after}</>}
        </h1>
        {lead && <p className="mt-2 text-[1.02rem] text-muted">{lead}</p>}
      </div>
      {action}
    </header>
  );
}

const fieldCls = "min-h-11 w-full rounded-lg border-2 border-line bg-surface px-3 text-ink placeholder:text-muted/80";

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={cx(fieldCls, props.className)} />;
}

export function Select({ className, children, ...rest }: ComponentProps<"select">) {
  return (
    <select {...rest} className={cx(fieldCls, "appearance-none bg-[length:12px] bg-[right_0.8rem_center] bg-no-repeat pr-9", className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%2355505e' stroke-width='2' fill='none'/%3E%3C/svg%3E\")" }}>
      {children}
    </select>
  );
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={cx(fieldCls, "py-2.5 leading-relaxed", props.className)} />;
}

export function Field({ label, hint, children, className }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

/** Small note shown wherever the AI produced something, saying how it was made. */
export function AiNote({ method, children }: { method: "ai" | "rules"; children?: ReactNode }) {
  return (
    <p className="flex items-center gap-2 font-mono text-xs text-muted">
      <span className={cx("inline-block size-2 rounded-full", method === "ai" ? "bg-[var(--teal)]" : "bg-[var(--amber)]")} aria-hidden />
      {method === "ai" ? "Read by the AI model" : "AI is off: rule-based reading"}
      {children}
    </p>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-line-soft px-6 py-10 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      {children && <div className="mt-1 text-muted">{children}</div>}
    </div>
  );
}
